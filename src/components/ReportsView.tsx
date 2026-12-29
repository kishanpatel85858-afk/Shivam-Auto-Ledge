import React, { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import type {
  CustomerSummary,
  DashboardMetrics,
  Payment,
  Purchase,
  SalesSeriesPoint,
} from '../types';
import {
  buildCsvReport,
  buildDailySeries,
  buildMonthlySeries,
  formatDateDisplay,
  formatINR,
  getTodayISO,
} from '../utils/ledger';
import { downloadTextFile } from '../utils/storage';

type ReportTab = 'all' | 'pending' | 'daily' | 'monthly';

interface ReportsViewProps {
  metrics: DashboardMetrics;
  summaries: CustomerSummary[];
  purchases: Purchase[];
  payments: Payment[];
  businessName: string;
  onOpenCustomer: (customerId: string) => void;
}

const DualBarChart: React.FC<{ data: SalesSeriesPoint[]; title: string }> = ({ data, title }) => {
  const maxVal = Math.max(
    1,
    ...data.flatMap((d) => [d.sales, d.collections])
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-[#0B1B34]">{title}</h3>
        <div className="flex items-center gap-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#0B1B34]" aria-hidden="true" />
            Sales / Udhaar
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#15803D]" aria-hidden="true" />
            Collections
          </span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4">
        <div className="overflow-x-auto">
          <div
            className="flex min-w-[440px] items-end justify-between gap-3 border-b border-slate-200 px-2 pb-2 pt-4"
            style={{ height: '210px' }}
          >
            {data.map((point) => {
              const salesHeight = point.sales > 0 ? Math.max(6, (point.sales / maxVal) * 150) : 0;
              const colHeight =
                point.collections > 0 ? Math.max(6, (point.collections / maxVal) * 150) : 0;
              return (
                <div key={point.key} className="flex flex-1 flex-col items-center gap-2">
                  <div className="flex h-[155px] items-end justify-center gap-1.5">
                    <div
                      title={`Sales: ${formatINR(point.sales)}`}
                      className="w-4 rounded-t bg-[#0B1B34] transition-all sm:w-5"
                      style={{ height: `${salesHeight}px` }}
                    />
                    <div
                      title={`Collections: ${formatINR(point.collections)}`}
                      className="w-4 rounded-t bg-[#15803D] transition-all sm:w-5"
                      style={{ height: `${colHeight}px` }}
                    />
                  </div>
                  <span className="whitespace-nowrap font-mono text-[11px] text-slate-500">
                    {point.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export const ReportsView: React.FC<ReportsViewProps> = ({
  metrics,
  summaries,
  purchases,
  payments,
  businessName,
  onOpenCustomer,
}) => {
  const [activeTab, setActiveTab] = useState<ReportTab>('all');

  const pendingSummaries = useMemo(
    () =>
      summaries
        .filter((s) => s.remainingBalance > 0)
        .sort((a, b) => b.remainingBalance - a.remainingBalance),
    [summaries]
  );

  const dailySeries = useMemo(
    () => buildDailySeries(purchases, payments, 7),
    [purchases, payments]
  );

  const monthlySeries = useMemo(
    () => buildMonthlySeries(purchases, payments, 6),
    [purchases, payments]
  );

  const handleExportCsv = () => {
    const today = getTodayISO();
    if (activeTab === 'all' || activeTab === 'pending') {
      const target = activeTab === 'pending' ? pendingSummaries : summaries;
      const csv = buildCsvReport(
        [
          'Customer ID',
          'Full Name',
          'Mobile',
          'City',
          'Address',
          'Vehicle Number',
          'Total Purchase (INR)',
          'Total Paid (INR)',
          'Remaining Balance (INR)',
          'Status',
          'Due Date',
        ],
        target.map((s) => [
          s.customer.id,
          s.customer.fullName,
          s.customer.mobile,
          s.customer.city,
          s.customer.address,
          s.customer.vehicleNumber,
          s.totalPurchased,
          s.totalPaid,
          s.remainingBalance,
          s.status,
          s.latestDueDate || '',
        ])
      );
      downloadTextFile(
        `ANURAG-${activeTab === 'pending' ? 'Pending-Payments' : 'All-Customers'}-${today}.csv`,
        csv,
        'text/csv;charset=utf-8;'
      );
      return;
    }

    const series = activeTab === 'daily' ? dailySeries : monthlySeries;
    const csv = buildCsvReport(
      ['Period', 'Sales / Udhaar (INR)', 'Collections (INR)', 'Net Balance Added (INR)'],
      series.map((p) => [p.label, p.sales, p.collections, p.sales - p.collections])
    );
    downloadTextFile(
      `ANURAG-${activeTab === 'daily' ? 'Daily-Sales' : 'Monthly-Sales'}-${today}.csv`,
      csv,
      'text/csv;charset=utf-8;'
    );
  };

  return (
    <div className="print-area space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#0B1B34]">Reports &amp; Exports</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            {businessName} · Financial summary as of {formatDateDisplay(getTodayISO())}
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-[#0B1B34] hover:bg-slate-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#0B1B34] px-4 py-2 text-sm font-semibold text-white hover:bg-[#13284A]"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Export PDF / Print
          </button>
        </div>
      </div>

      {/* Print header visible only on PDF print */}
      <div className="print-only border-b border-slate-300 pb-3">
        <h1 className="text-2xl font-bold text-black">{businessName} — Ledger Report</h1>
        <p className="text-xs text-slate-600">
          Generated from ANURAG on {formatDateDisplay(getTodayISO())}
        </p>
      </div>

      {/* Summary Bar */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Total Udhaar</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-[#0B1B34] tabular-nums">
            {formatINR(metrics.totalUdhaar)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Total Collections</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-[#15803D] tabular-nums">
            {formatINR(metrics.totalReceived)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Total Pending Balance</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-red-700 tabular-nums">
            {formatINR(metrics.totalRemaining)}
          </p>
        </div>
      </div>

      {/* Segmented Report Tabs */}
      <div
        className="no-print flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-200/70 p-1"
        role="tablist"
        aria-label="Report views"
      >
        {(
          [
            { id: 'all', label: `All Customers (${summaries.length})` },
            { id: 'pending', label: `Pending Payments (${pendingSummaries.length})` },
            { id: 'daily', label: 'Daily Sales (7 Days)' },
            { id: 'monthly', label: 'Monthly Sales (6 Months)' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-[38px] whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              activeTab === tab.id
                ? 'bg-white text-[#0B1B34] shadow-sm'
                : 'text-slate-600 hover:text-[#0B1B34]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {(activeTab === 'all' || activeTab === 'pending') && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                  <th className="px-5 py-3">Customer ID</th>
                  <th className="px-4 py-3">Name &amp; Mobile</th>
                  <th className="px-4 py-3">City / Vehicle</th>
                  <th className="px-4 py-3 text-right">Purchased</th>
                  <th className="px-4 py-3 text-right">Paid</th>
                  <th className="px-5 py-3 text-right">Remaining</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(activeTab === 'pending' ? pendingSummaries : summaries).map((s) => (
                  <tr key={s.customer.id}>
                    <td className="whitespace-nowrap px-5 py-3 font-mono text-xs text-slate-600 tabular-nums">
                      {s.customer.id}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => onOpenCustomer(s.customer.id)}
                        className="font-semibold text-[#0B1B34] hover:text-[#15803D] hover:underline"
                      >
                        {s.customer.fullName}
                      </button>
                      <p className="font-mono text-xs text-slate-500 tabular-nums">
                        {s.customer.mobile}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {s.customer.city}
                      {s.customer.vehicleNumber ? ` · ${s.customer.vehicleNumber}` : ''}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-mono tabular-nums">
                      {formatINR(s.totalPurchased)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-[#15803D] tabular-nums">
                      {formatINR(s.totalPaid)}
                    </td>
                    <td
                      className={`whitespace-nowrap px-5 py-3 text-right font-mono font-bold tabular-nums ${
                        s.remainingBalance > 0 ? 'text-red-700' : 'text-[#15803D]'
                      }`}
                    >
                      {formatINR(s.remainingBalance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'daily' && (
        <div className="space-y-6">
          <DualBarChart data={dailySeries} title="Daily Sales vs Collections (Last 7 Days)" />
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                  <th className="px-5 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Sales / Udhaar</th>
                  <th className="px-4 py-3 text-right">Collections</th>
                  <th className="px-5 py-3 text-right">Net Difference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dailySeries.map((pt) => (
                  <tr key={pt.key}>
                    <td className="px-5 py-3 font-mono text-xs text-slate-700">{pt.label}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">
                      {formatINR(pt.sales)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[#15803D] tabular-nums">
                      {formatINR(pt.collections)}
                    </td>
                    <td className="px-5 py-3 text-right font-mono font-semibold text-[#0B1B34] tabular-nums">
                      {formatINR(pt.sales - pt.collections)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'monthly' && (
        <div className="space-y-6">
          <DualBarChart data={monthlySeries} title="Monthly Sales vs Collections (Last 6 Months)" />
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                  <th className="px-5 py-3">Month</th>
                  <th className="px-4 py-3 text-right">Sales / Udhaar</th>
                  <th className="px-4 py-3 text-right">Collections</th>
                  <th className="px-5 py-3 text-right">Net Difference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {monthlySeries.map((pt) => (
                  <tr key={pt.key}>
                    <td className="px-5 py-3 font-mono text-xs text-slate-700">{pt.label}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">
                      {formatINR(pt.sales)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[#15803D] tabular-nums">
                      {formatINR(pt.collections)}
                    </td>
                    <td className="px-5 py-3 text-right font-mono font-semibold text-[#0B1B34] tabular-nums">
                      {formatINR(pt.sales - pt.collections)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
