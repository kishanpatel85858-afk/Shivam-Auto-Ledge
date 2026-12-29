import React, { useEffect } from 'react';
import { Printer, X } from 'lucide-react';
import type { Customer, Payment, SecuritySettings } from '../../types';
import { formatDateDisplay, formatINR } from '../../utils/ledger';

interface ReceiptModalProps {
  open: boolean;
  payment: Payment | null;
  customer: Customer | null;
  remainingAfter: number;
  settings: SecuritySettings;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  open,
  payment,
  customer,
  remainingAfter,
  settings,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || !payment || !customer) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#071224]/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
    >
      <div className="print-area w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="no-print flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <h2 id="receipt-modal-title" className="text-base font-semibold text-[#0B1B34]">
            Payment Receipt
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          <div className="border-b border-slate-200 pb-4 text-center">
            <p className="text-lg font-bold tracking-tight text-[#0B1B34]">
              {settings.businessName}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">{settings.shopAddress}</p>
            <p className="mt-0.5 font-mono text-xs text-slate-600 tabular-nums">
              Ph: +91 {settings.ownerMobile}
            </p>
          </div>

          <div className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Receipt No.</span>
              <span className="font-mono font-semibold text-[#0B1B34] tabular-nums">
                {payment.receiptNumber}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Date</span>
              <span className="font-mono text-[#0B1B34] tabular-nums">
                {formatDateDisplay(payment.paymentDate)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Customer</span>
              <span className="font-semibold text-[#0B1B34]">{customer.fullName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Customer ID</span>
              <span className="font-mono text-slate-700 tabular-nums">{customer.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Payment Method</span>
              <span className="font-medium text-[#0B1B34]">{payment.method}</span>
            </div>
            {payment.notes && (
              <div className="flex justify-between gap-4">
                <span className="shrink-0 text-slate-500">Notes</span>
                <span className="text-right text-slate-700">{payment.notes}</span>
              </div>
            )}
          </div>

          <div className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 text-center">
            <p className="text-xs font-medium text-[#166534]">Amount Received</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#15803D] tabular-nums">
              {formatINR(payment.amount)}
            </p>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3 text-sm">
            <span className="text-slate-600">Current Remaining Balance</span>
            <span className="font-mono font-bold text-[#0B1B34] tabular-nums">
              {formatINR(remainingAfter)}
            </span>
          </div>
          <p className="mt-3 text-center text-xs text-slate-400">
            Recorded by {payment.recordedBy} · Thank you for your business.
          </p>
        </div>

        <div className="no-print flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0B1B34] px-4 py-2 text-sm font-semibold text-white hover:bg-[#13284A]"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print / Save PDF
          </button>
        </div>
      </div>
    </div>
  );
};
