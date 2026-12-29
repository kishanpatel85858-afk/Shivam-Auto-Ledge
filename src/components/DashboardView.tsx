import React from 'react';
import {
  ArrowUpRight,
  IndianRupee,
  MessageCircle,
  Plus,
  ShoppingBag,
  UserPlus,
} from 'lucide-react';
import type { CustomerSummary, DashboardMetrics, TransactionItem } from '../types';
import { formatDateDisplay, formatINR } from '../utils/ledger';

interface DashboardViewProps {
  metrics: DashboardMetrics;
  summaries: CustomerSummary[];
  transactions: TransactionItem[];
  onAddCustomer: () => void;
  onAddPurchase: (customerId?: string) => void;
  onReceivePayment: (customerId?: string) => void;
  onOpenCustomer: (customerId: string) => void;
  onOpenWhatsApp: (summary: CustomerSummary) => void;
  onViewAllCustomers: () => void;
  onOpenReceipt: (paymentId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  metrics,
  summaries,
  transactions,
  onAddCustomer,
  onAddPurchase,
  onReceivePayment,
  onOpenCustomer,
  onOpenWhatsApp,
  onViewAllCustomers,
  onOpenReceipt,
}) => {
  const pendingList = summaries
    .filter((s) => s.remainingBalance > 0)
    .sort((a, b) => {
      if (a.status === 'Overdue' && b.status !== 'Overdue') return -1;
      if (b.status === 'Overdue' && a.status !== 'Overdue') return 1;
      return b.remainingBalance - a.remainingBalance;
    })
    .slice(0, 5);

  const recentTx = transactions.slice(0, 7);

  return (
    <div className="space-y-8">
      {/* Primary Action Strip */}
      <section className="flex flex-col gap-4 rounded-xl bg-[#0B1B34] p-6 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-emerald-300">
            SHIVAM AUTOMOBILES · Offline Credit Ledger
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-white">
            Daily Udhaar &amp; Collection Summary
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            Track customer balances, record sales, collect payments, and send Hindi WhatsApp reminders.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:shrink-0">
          <button
            type="button"
            onClick={onAddCustomer}
            className="col-span-2 inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#15803D] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#16A34A] sm:col-span-1"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            Add New Customer
          </button>
          <button
            type="button"
            onClick={() => onAddPurchase()}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/15"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            Add Udhaar
          </button>
          <button
            type="button"
            onClick={() => onReceivePayment()}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-white px-4 py-2 text-sm font-semibold text-[#0B1B34] transition-colors hover:bg-slate-100"
          >
            <IndianRupee className="h-4 w-4" aria-hidden="true" />
            Receive Pay
          </button>
        </div>
      </section>

      {/* 6 KPI Summary Metrics */}
      <section aria-label="Key business metrics">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
          <article className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">Total Customers</p>
            <p
              data-testid="kpi-total-customers"
              className="mt-1.5 font-mono text-2xl font-bold text-[#0B1B34] tabular-nums sm:mt-2 sm:text-3xl"
            >
              {metrics.totalCustomers}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {metrics.pendingCustomersCount} pending · {metrics.totalCustomers - metrics.pendingCustomersCount} cleared
            </p>
          </article>

          <article className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">Total Udhaar Amount</p>
            <p
              data-testid="kpi-total-udhaar"
              className="mt-1.5 font-mono text-2xl font-bold text-[#0B1B34] tabular-nums sm:mt-2 sm:text-3xl"
            >
              {formatINR(metrics.totalUdhaar)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Cumulative sales &amp; credit
            </p>
          </article>

          <article className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">Total Received Amount</p>
            <p
              data-testid="kpi-total-received"
              className="mt-1.5 font-mono text-2xl font-bold text-[#15803D] tabular-nums sm:mt-2 sm:text-3xl"
            >
              {formatINR(metrics.totalReceived)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {metrics.totalUdhaar > 0
                ? `${Math.round((metrics.totalReceived / metrics.totalUdhaar) * 100)}% collected overall`
                : 'No sales recorded yet'}
            </p>
          </article>

          <article className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">Total Remaining Balance</p>
            <p
              data-testid="kpi-total-remaining"
              className={`mt-1.5 font-mono text-2xl font-bold tabular-nums sm:mt-2 sm:text-3xl ${
                metrics.totalRemaining > 0 ? 'text-red-700' : 'text-[#15803D]'
              }`}
            >
              {formatINR(metrics.totalRemaining)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {metrics.overdueCustomersCount > 0
                ? `${metrics.overdueCustomersCount} overdue account${metrics.overdueCustomersCount > 1 ? 's' : ''}`
                : 'No overdue accounts'}
            </p>
          </article>

          <article className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">Today&apos;s Payments</p>
            <p
              data-testid="kpi-todays-payments"
              className="mt-1.5 font-mono text-2xl font-bold text-[#15803D] tabular-nums sm:mt-2 sm:text-3xl"
            >
              {formatINR(metrics.todaysPayments)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {metrics.todaysPaymentsCount} payment{metrics.todaysPaymentsCount === 1 ? '' : 's'} today
            </p>
          </article>

          <article className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">Pending Payments</p>
            <p
              data-testid="kpi-pending-customers"
              className="mt-1.5 font-mono text-2xl font-bold text-[#0B1B34] tabular-nums sm:mt-2 sm:text-3xl"
            >
              {metrics.pendingCustomersCount}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Customers awaiting collection
            </p>
          </article>
        </div>
      </section>

      {/* Main Two-Column Split */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Pending Reminders */}
        <section className="xl:col-span-5">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h3 className="text-base font-semibold text-[#0B1B34]">Pending Payments</h3>
                <p className="text-xs text-slate-500">Quick follow-up via WhatsApp or payment entry</p>
              </div>
              <button
                type="button"
                onClick={onViewAllCustomers}
                className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-[#0B1B34] hover:text-[#15803D]"
              >
                View All
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {pendingList.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm font-medium text-[#0B1B34]">All accounts are settled</p>
                <p className="mt-1 text-xs text-slate-500">
                  Add a new udhaar purchase to start tracking pending balances.
                </p>
                <button
                  type="button"
                  onClick={() => onAddPurchase()}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#0B1B34] px-4 py-2 text-xs font-semibold text-white hover:bg-[#13284A]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add Purchase
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {pendingList.map((summary) => (
                  <li
                    key={summary.customer.id}
                    className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onOpenCustomer(summary.customer.id)}
                        className="truncate text-left text-sm font-semibold text-[#0B1B34] hover:text-[#15803D] hover:underline"
                      >
                        {summary.customer.fullName}
                      </button>
                      <p className="mt-0.5 truncate text-xs text-slate-500 tabular-nums">
                        {summary.customer.id}
                        <span aria-hidden="true"> · </span>
                        {summary.status === 'Overdue' ? (
                          <span className="font-semibold text-red-700">
                            Overdue ({formatDateDisplay(summary.latestDueDate)})
                          </span>
                        ) : (
                          <span>Due {formatDateDisplay(summary.latestDueDate)}</span>
                        )}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <span className="font-mono text-sm font-bold text-red-700 tabular-nums">
                        {formatINR(summary.remainingBalance)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onReceivePayment(summary.customer.id)}
                          aria-label={`Receive payment from ${summary.customer.fullName}`}
                          className="min-h-[36px] rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-[#0B1B34] hover:bg-slate-100"
                        >
                          Pay
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenWhatsApp(summary)}
                          aria-label={`Send WhatsApp reminder to ${summary.customer.fullName}`}
                          className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg bg-[#16A34A] text-white transition-colors hover:bg-[#15803D]"
                        >
                          <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Recent Transactions */}
        <section className="xl:col-span-7">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h3 className="text-base font-semibold text-[#0B1B34]">Recent Transactions</h3>
                <p className="text-xs text-slate-500">Latest purchases and payments across all accounts</p>
              </div>
              <button
                type="button"
                onClick={() => onReceivePayment()}
                className="whitespace-nowrap text-xs font-semibold text-[#15803D] hover:text-[#166534]"
              >
                + Record Payment
              </button>
            </div>

            {recentTx.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm font-medium text-[#0B1B34]">No transactions yet</p>
                <p className="mt-1 text-xs text-slate-500">
                  Start by adding a customer purchase or recording a payment.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                      <th className="px-5 py-3">Date</th>
                      <th className="px-4 py-3">Customer / Entry</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-5 py-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentTx.map((tx) => (
                      <tr key={`${tx.kind}-${tx.id}`} className="hover:bg-slate-50/70">
                        <td className="whitespace-nowrap px-5 py-3 font-mono text-xs text-slate-500 tabular-nums">
                          {formatDateDisplay(tx.date)}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => onOpenCustomer(tx.customerId)}
                            className="font-semibold text-[#0B1B34] hover:text-[#15803D] hover:underline"
                          >
                            {tx.customerName}
                          </button>
                          <p className="max-w-[260px] truncate text-xs text-slate-500">
                            {tx.title}
                            {tx.kind === 'payment' ? ` · ${tx.receiptNumber}` : ''}
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-xs">
                          {tx.kind === 'payment' ? (
                            <button
                              type="button"
                              onClick={() => onOpenReceipt(tx.id)}
                              className="font-medium text-[#15803D] hover:underline"
                            >
                              Payment · Receipt
                            </button>
                          ) : (
                            <span className="font-medium text-slate-600">Purchase</span>
                          )}
                        </td>
                        <td
                          className={`whitespace-nowrap px-5 py-3 text-right font-mono font-semibold tabular-nums ${
                            tx.kind === 'payment' ? 'text-[#15803D]' : 'text-[#0B1B34]'
                          }`}
                        >
                          {tx.kind === 'payment' ? '+' : ''}
                          {formatINR(tx.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
