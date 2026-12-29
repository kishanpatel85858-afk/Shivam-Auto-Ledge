import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { CustomerSummary, PaymentMethod } from '../../types';
import { formatINR, getTodayISO } from '../../utils/ledger';

interface PaymentModalProps {
  open: boolean;
  summaries: CustomerSummary[];
  defaultCustomerId?: string;
  onClose: () => void;
  onSave: (data: {
    customerId: string;
    amount: number;
    paymentDate: string;
    method: PaymentMethod;
    notes: string;
  }) => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  open,
  summaries,
  defaultCustomerId,
  onClose,
  onSave,
}) => {
  const [customerId, setCustomerId] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState(getTodayISO());
  const [method, setMethod] = useState<PaymentMethod>('Cash');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    const preferred =
      defaultCustomerId ||
      summaries.find((s) => s.remainingBalance > 0)?.customer.id ||
      summaries[0]?.customer.id ||
      '';
    setCustomerId(preferred);
    setAmount('');
    setPaymentDate(getTodayISO());
    setMethod('UPI');
    setNotes('');
    setErrors({});
  }, [open, defaultCustomerId, summaries]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const selectedSummary = summaries.find((s) => s.customer.id === customerId) ?? null;
  const numericAmount = Number.parseFloat(amount) || 0;
  const projectedBalance = selectedSummary
    ? Math.max(0, Math.round((selectedSummary.remainingBalance - numericAmount) * 100) / 100)
    : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!customerId) nextErrors.customerId = 'Please select a customer.';
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      nextErrors.amount = 'Enter a payment amount greater than 0.';
    }
    if (!paymentDate) nextErrors.paymentDate = 'Payment date is required.';
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave({
      customerId,
      amount: Math.round(numericAmount * 100) / 100,
      paymentDate,
      method,
      notes: notes.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#071224]/60 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-slate-200 bg-white shadow-xl sm:rounded-xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <h2 id="payment-modal-title" className="text-lg font-semibold text-[#0B1B34]">
              Receive Payment
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Generates a numbered receipt and updates remaining balance instantly.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close payment form"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6" noValidate>
          <div>
            <label htmlFor="pay-customer" className="block text-sm font-medium text-[#0B1B34]">
              Customer Name <span className="text-red-700">*</span>
            </label>
            <select
              id="pay-customer"
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1B34] outline-none focus:border-[#0B1B34] focus:ring-2 focus:ring-[#0B1B34]/15"
            >
              <option value="">Choose a customer...</option>
              {summaries.map((s) => (
                <option key={s.customer.id} value={s.customer.id}>
                  {s.customer.fullName} — Due: {formatINR(s.remainingBalance)}
                </option>
              ))}
            </select>
            {errors.customerId && (
              <p className="mt-1 text-xs font-medium text-red-700">{errors.customerId}</p>
            )}
          </div>

          {selectedSummary && (
            <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-[#F4F6F9] px-4 py-3 text-sm">
              <div>
                <p className="text-xs text-slate-500">Current Pending Balance</p>
                <p className="font-mono text-base font-bold text-[#0B1B34] tabular-nums">
                  {formatINR(selectedSummary.remainingBalance)}
                </p>
              </div>
              {selectedSummary.remainingBalance > 0 && (
                <button
                  type="button"
                  onClick={() => setAmount(String(selectedSummary.remainingBalance))}
                  className="whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1B34] hover:bg-slate-50"
                >
                  Fill Full Due
                </button>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pay-amount" className="block text-sm font-medium text-[#0B1B34]">
                Payment Amount (₹) <span className="text-red-700">*</span>
              </label>
              <input
                id="pay-amount"
                type="number"
                min={1}
                step="0.01"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (errors.amount) setErrors((p) => ({ ...p, amount: '' }));
                }}
                placeholder="Enter amount"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-[#0B1B34] outline-none tabular-nums focus:border-[#15803D] focus:ring-2 focus:ring-[#15803D]/15"
              />
              {errors.amount && (
                <p className="mt-1 text-xs font-medium text-red-700">{errors.amount}</p>
              )}
            </div>

            <div>
              <label htmlFor="pay-date" className="block text-sm font-medium text-[#0B1B34]">
                Payment Date <span className="text-red-700">*</span>
              </label>
              <input
                id="pay-date"
                type="date"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-[#0B1B34] outline-none tabular-nums focus:border-[#0B1B34] focus:ring-2 focus:ring-[#0B1B34]/15"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="pay-method" className="block text-sm font-medium text-[#0B1B34]">
                Payment Method
              </label>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {(['Cash', 'UPI', 'Bank Transfer', 'Card', 'Cheque'] as PaymentMethod[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMethod(m)}
                    className={`min-h-[38px] whitespace-nowrap rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      method === m
                        ? 'border-[#0B1B34] bg-[#0B1B34] text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="pay-notes" className="block text-sm font-medium text-[#0B1B34]">
                Notes
              </label>
              <input
                id="pay-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="UPI ref no., cheque no., or remark"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1B34] outline-none focus:border-[#0B1B34] focus:ring-2 focus:ring-[#0B1B34]/15"
              />
            </div>
          </div>

          {selectedSummary && numericAmount > 0 && (
            <div className="flex items-center justify-between border-t border-dashed border-slate-200 pt-3 text-sm">
              <span className="text-slate-600">Updated Remaining Balance</span>
              <span
                className={`font-mono font-bold tabular-nums ${
                  projectedBalance === 0 ? 'text-[#15803D]' : 'text-[#0B1B34]'
                }`}
              >
                {formatINR(projectedBalance)}
              </span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[42px] whitespace-nowrap rounded-lg bg-[#15803D] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#166534]"
            >
              Record Payment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
