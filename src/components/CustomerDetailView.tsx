import React from 'react';
import {
  ArrowLeft,
  Edit3,
  IndianRupee,
  MapPin,
  MessageCircle,
  Phone,
  Receipt,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react';
import type { CustomerSummary, TransactionItem, UserRole } from '../types';
import { formatDateDisplay, formatINR } from '../utils/ledger';

interface CustomerDetailViewProps {
  summary: CustomerSummary;
  transactions: TransactionItem[];
  activeRole: UserRole;
  onBack: () => void;
  onEditCustomer: () => void;
  onDeleteCustomer: () => void;
  onAddPurchase: () => void;
  onReceivePayment: () => void;
  onOpenWhatsApp: () => void;
  onOpenReceipt: (paymentId: string) => void;
  onDeletePurchase: (purchaseId: string, label: string) => void;
  onDeletePayment: (paymentId: string, label: string) => void;
}

export const CustomerDetailView: React.FC<CustomerDetailViewProps> = ({
  summary,
  transactions,
  activeRole,
  onBack,
  onEditCustomer,
  onDeleteCustomer,
  onAddPurchase,
  onReceivePayment,
  onOpenWhatsApp,
  onOpenReceipt,
  onDeletePurchase,
  onDeletePayment,
}) => {
  const { customer } = summary;
  const purchases = transactions.filter((t) => t.kind === 'purchase');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-[#0B1B34] hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Customers
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onEditCustomer}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-[#0B1B34] hover:bg-slate-50"
          >
            <Edit3 className="h-4 w-4" aria-hidden="true" />
            Edit
          </button>
          <button
            type="button"
            onClick={onDeleteCustomer}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            {activeRole === 'STAFF' ? 'Delete (Owner PIN)' : 'Delete'}
          </button>
        </div>
      </div>

      {/* Customer Profile Header & Large Green WhatsApp CTA */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <p className="font-mono text-xs font-medium text-slate-500 tabular-nums">
              {customer.id}
              <span aria-hidden="true"> · </span>
              {summary.status === 'Overdue' ? (
                <span className="font-semibold text-red-700">Payment Overdue</span>
              ) : summary.status === 'Pending' ? (
                <span className="font-semibold text-amber-800">Payment Pending</span>
              ) : (
                <span className="font-semibold text-[#15803D]">Account Settled</span>
              )}
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[#0B1B34]">{customer.fullName}</h2>

            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                <Phone className="h-4 w-4 text-slate-400" aria-hidden="true" />
                +91 {customer.mobile}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-slate-400" aria-hidden="true" />
                {customer.address}, {customer.city}
              </span>
              {customer.vehicleNumber && (
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <Truck className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  {customer.vehicleNumber}
                </span>
              )}
            </div>

            {customer.notes && (
              <p className="mt-3 text-sm text-slate-500">Notes: {customer.notes}</p>
            )}
          </div>

          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:min-w-[260px]">
            <button
              type="button"
              onClick={onOpenWhatsApp}
              className="flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-lg bg-[#16A34A] px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#15803D]"
            >
              <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
              Send WhatsApp Reminder
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onAddPurchase}
                className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-[#0B1B34] px-3 py-2 text-xs font-semibold text-white hover:bg-[#13284A]"
              >
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                Add Purchase
              </button>
              <button
                type="button"
                onClick={onReceivePayment}
                className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#0B1B34] hover:bg-slate-50"
              >
                <IndianRupee className="h-3.5 w-3.5" aria-hidden="true" />
                Receive Pay
              </button>
            </div>
          </div>
        </div>

        {/* Summary Totals */}
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 sm:grid-cols-3">
          <div>
            <p className="text-xs font-medium text-slate-500">Total Purchase Amount</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#0B1B34] tabular-nums">
              {formatINR(summary.totalPurchased)}
            </p>
            <p className="text-xs text-slate-500">{summary.purchaseCount} purchases</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Total Paid Amount</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#15803D] tabular-nums">
              {formatINR(summary.totalPaid)}
            </p>
            <p className="text-xs text-slate-500">{summary.paymentCount} payment entries</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Total Remaining Amount</p>
            <p
              data-testid="detail-remaining-balance"
              className={`mt-1 font-mono text-2xl font-bold tabular-nums ${
                summary.remainingBalance > 0 ? 'text-red-700' : 'text-[#15803D]'
              }`}
            >
              {formatINR(summary.remainingBalance)}
            </p>
            <p className="text-xs text-slate-500">
              {summary.remainingBalance > 0 && summary.latestDueDate
                ? `Due by ${formatDateDisplay(summary.latestDueDate)}`
                : 'No pending dues'}
            </p>
          </div>
        </div>
      </section>

      {/* Purchased Products Summary */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h3 className="text-base font-semibold text-[#0B1B34]">Products Purchased</h3>
          <span className="text-xs text-slate-500 tabular-nums">{purchases.length} items</span>
        </div>
        {purchases.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">
            No products purchased yet for this customer.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                  <th className="px-5 py-3">Purchase Date</th>
                  <th className="px-4 py-3">Product / Description</th>
                  <th className="px-4 py-3 text-right">Qty</th>
                  <th className="px-4 py-3 text-right">Total Price</th>
                  <th className="px-4 py-3">Due Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {purchases.map((p) => (
                  <tr key={p.id}>
                    <td className="whitespace-nowrap px-5 py-3 font-mono text-xs text-slate-500 tabular-nums">
                      {formatDateDisplay(p.date)}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#0B1B34]">{p.title}</p>
                      <p className="text-xs text-slate-500">
                        {p.kind === 'purchase' ? p.raw.description || '—' : p.subtitle}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-slate-700 tabular-nums">
                      {p.kind === 'purchase' ? p.raw.quantity : '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-mono font-semibold text-[#0B1B34] tabular-nums">
                      {formatINR(p.amount)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-600 tabular-nums">
                      {p.kind === 'purchase' ? formatDateDisplay(p.dueDate) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Complete Transaction History */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h3 className="text-base font-semibold text-[#0B1B34]">Complete Transaction History</h3>
          <span className="text-xs text-slate-500 tabular-nums">
            {transactions.length} entries
          </span>
        </div>

        {transactions.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">
            No transactions recorded yet. Add a purchase or receive a payment to begin.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {transactions.map((tx) => (
              <li
                key={`${tx.kind}-${tx.id}`}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[#0B1B34]">{tx.title}</span>
                    <span className="text-xs text-slate-400" aria-hidden="true">
                      ·
                    </span>
                    <span
                      className={`text-xs font-medium ${
                        tx.kind === 'payment' ? 'text-[#15803D]' : 'text-slate-600'
                      }`}
                    >
                      {tx.kind === 'payment' ? 'Payment Received' : 'Udhaar / Purchase'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {formatDateDisplay(tx.date)}
                    <span aria-hidden="true"> · </span>
                    {tx.subtitle}
                    <span aria-hidden="true"> · </span>
                    By {tx.recordedBy}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span
                    className={`font-mono text-base font-bold tabular-nums ${
                      tx.kind === 'payment' ? 'text-[#15803D]' : 'text-[#0B1B34]'
                    }`}
                  >
                    {tx.kind === 'payment' ? '+' : ''}
                    {formatINR(tx.amount)}
                  </span>

                  <div className="flex items-center gap-1.5">
                    {tx.kind === 'payment' && (
                      <button
                        type="button"
                        onClick={() => onOpenReceipt(tx.id)}
                        aria-label={`View receipt ${tx.receiptNumber}`}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-[#0B1B34] hover:bg-slate-50"
                      >
                        <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
                        Receipt
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        tx.kind === 'purchase'
                          ? onDeletePurchase(tx.id, tx.title)
                          : onDeletePayment(tx.id, tx.receiptNumber)
                      }
                      aria-label={`Delete ${tx.title}`}
                      className="flex min-h-[34px] min-w-[34px] items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
