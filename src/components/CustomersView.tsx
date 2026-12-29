import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  MessageCircle,
  Search,
  UserPlus,
  X,
} from 'lucide-react';
import type { CustomerSummary } from '../types';
import {
  filterCustomerSummaries,
  formatDateDisplay,
  formatINR,
} from '../utils/ledger';

interface CustomersViewProps {
  summaries: CustomerSummary[];
  onAddCustomer: () => void;
  onOpenCustomer: (customerId: string) => void;
  onOpenWhatsApp: (summary: CustomerSummary) => void;
  onReceivePayment: (customerId: string) => void;
}

export const CustomersView: React.FC<CustomersViewProps> = ({
  summaries,
  onAddCustomer,
  onOpenCustomer,
  onOpenWhatsApp,
  onReceivePayment,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'overdue' | 'clear'>('all');

  const counts = useMemo(
    () => ({
      all: summaries.length,
      pending: summaries.filter((s) => s.remainingBalance > 0).length,
      overdue: summaries.filter((s) => s.status === 'Overdue').length,
      clear: summaries.filter((s) => s.remainingBalance === 0).length,
    }),
    [summaries]
  );

  const filtered = useMemo(
    () =>
      filterCustomerSummaries(summaries, searchQuery, statusFilter).sort(
        (a, b) => b.remainingBalance - a.remainingBalance || a.customer.fullName.localeCompare(b.customer.fullName)
      ),
    [summaries, searchQuery, statusFilter]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#0B1B34]">Customer Directory</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Search by full name, mobile number, Customer ID, or vehicle number.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddCustomer}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#15803D] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#166534]"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          Add New Customer
        </button>
      </div>

      {/* Search & Segmented Filter Controls */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-md">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <label htmlFor="customer-search-input" className="sr-only">
            Search customers by name, mobile, ID, or vehicle number
          </label>
          <input
            id="customer-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, mobile, SA-1001, or vehicle no..."
            className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-[#F8FAFC] py-2 pr-9 pl-10 text-sm text-[#0B1B34] outline-none transition-colors focus:border-[#0B1B34] focus:bg-white focus:ring-2 focus:ring-[#0B1B34]/15"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div
          className="flex items-center gap-1 overflow-x-auto rounded-lg bg-[#F4F6F9] p-1"
          role="tablist"
          aria-label="Filter customers by payment status"
        >
          {(
            [
              { id: 'all', label: `All (${counts.all})` },
              { id: 'pending', label: `Pending (${counts.pending})` },
              { id: 'overdue', label: `Overdue (${counts.overdue})` },
              { id: 'clear', label: `Cleared (${counts.clear})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`min-h-[36px] whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === tab.id
                  ? 'bg-white text-[#0B1B34] shadow-sm'
                  : 'text-slate-600 hover:text-[#0B1B34]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results Table / Cards */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-base font-semibold text-[#0B1B34]">No matching customers found</p>
            <p className="mt-1 text-sm text-slate-500">
              {searchQuery
                ? `No customer matches "${searchQuery}". Try searching by mobile number or Customer ID.`
                : 'Add your first customer to start maintaining the udhaar ledger.'}
            </p>
            <div className="mt-4 flex justify-center gap-3">
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('all');
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Clear Filters
                </button>
              )}
              <button
                type="button"
                onClick={onAddCustomer}
                className="rounded-lg bg-[#15803D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#166534]"
              >
                Add New Customer
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-4 py-3">Mobile &amp; Vehicle</th>
                    <th className="px-4 py-3 text-right">Total Purchase</th>
                    <th className="px-4 py-3 text-right">Total Paid</th>
                    <th className="px-4 py-3 text-right">Remaining</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((s) => (
                    <tr key={s.customer.id} className="transition-colors hover:bg-slate-50/80">
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => onOpenCustomer(s.customer.id)}
                          className="font-semibold text-[#0B1B34] hover:text-[#15803D] hover:underline"
                        >
                          {s.customer.fullName}
                        </button>
                        <p className="text-xs text-slate-500">
                          <span className="font-mono tabular-nums">{s.customer.id}</span>
                          <span aria-hidden="true"> · </span>
                          {s.customer.city}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-mono text-xs font-medium text-[#0B1B34] tabular-nums">
                          +91 {s.customer.mobile}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-slate-500">
                          {s.customer.vehicleNumber || 'No vehicle'}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right font-mono text-slate-700 tabular-nums">
                        {formatINR(s.totalPurchased)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right font-mono text-[#15803D] tabular-nums">
                        {formatINR(s.totalPaid)}
                      </td>
                      <td
                        className={`whitespace-nowrap px-4 py-3.5 text-right font-mono font-bold tabular-nums ${
                          s.remainingBalance > 0 ? 'text-red-700' : 'text-[#15803D]'
                        }`}
                      >
                        {formatINR(s.remainingBalance)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs">
                        {s.status === 'Overdue' ? (
                          <span className="font-semibold text-red-700">
                            Overdue · {formatDateDisplay(s.latestDueDate)}
                          </span>
                        ) : s.status === 'Pending' ? (
                          <span className="font-medium text-amber-800">
                            Pending · {formatDateDisplay(s.latestDueDate)}
                          </span>
                        ) : (
                          <span className="font-medium text-[#15803D]">Cleared</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onReceivePayment(s.customer.id)}
                            className="min-h-[34px] rounded-md border border-slate-300 bg-white px-2.5 text-xs font-semibold text-[#0B1B34] hover:bg-slate-100"
                          >
                            Pay
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenWhatsApp(s)}
                            aria-label={`WhatsApp reminder for ${s.customer.fullName}`}
                            className="flex min-h-[34px] min-w-[34px] items-center justify-center rounded-md bg-[#16A34A] text-white hover:bg-[#15803D]"
                          >
                            <MessageCircle className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenCustomer(s.customer.id)}
                            aria-label={`Open profile for ${s.customer.fullName}`}
                            className="flex min-h-[34px] min-w-[34px] items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-[#0B1B34]"
                          >
                            <ChevronRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile List */}
            <ul className="divide-y divide-slate-100 md:hidden">
              {filtered.map((s) => (
                <li key={s.customer.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenCustomer(s.customer.id)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="truncate text-sm font-semibold text-[#0B1B34]">
                        {s.customer.fullName}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                        {s.customer.id} · {s.customer.mobile}
                        {s.customer.vehicleNumber ? ` · ${s.customer.vehicleNumber}` : ''}
                      </p>
                    </button>
                    <div className="text-right">
                      <p
                        className={`font-mono text-sm font-bold tabular-nums ${
                          s.remainingBalance > 0 ? 'text-red-700' : 'text-[#15803D]'
                        }`}
                      >
                        {formatINR(s.remainingBalance)}
                      </p>
                      <p className="text-[11px] font-medium text-slate-500">{s.status}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenCustomer(s.customer.id)}
                      className="min-h-[40px] flex-1 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-[#0B1B34]"
                    >
                      View Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => onReceivePayment(s.customer.id)}
                      className="min-h-[40px] flex-1 rounded-lg bg-[#0B1B34] text-xs font-semibold text-white"
                    >
                      Receive Pay
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenWhatsApp(s)}
                      aria-label={`WhatsApp reminder for ${s.customer.fullName}`}
                      className="flex min-h-[40px] min-w-[44px] items-center justify-center rounded-lg bg-[#16A34A] text-white"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
};
