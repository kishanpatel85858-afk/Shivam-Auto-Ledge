import React, { useEffect, useState } from 'react';
import { AlertCircle, Check, Copy, ExternalLink, MessageCircle, X } from 'lucide-react';
import type { CustomerSummary } from '../../types';
import {
  buildHindiWhatsAppMessage,
  buildWhatsAppUrl,
  validateIndianMobile,
} from '../../utils/ledger';

interface WhatsAppModalProps {
  open: boolean;
  summary: CustomerSummary | null;
  businessName: string;
  onClose: () => void;
}

export const WhatsAppModal: React.FC<WhatsAppModalProps> = ({
  open,
  summary,
  businessName,
  onClose,
}) => {
  const [message, setMessage] = useState('');
  const [mobileInput, setMobileInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [launchFeedback, setLaunchFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !summary) return;
    setMobileInput(summary.customer.mobile);
    setMessage(
      buildHindiWhatsAppMessage({
        customerName: summary.customer.fullName,
        productName: summary.latestPurchase?.productName || 'Automobile Parts & Service',
        totalAmount: summary.totalPurchased,
        paidAmount: summary.totalPaid,
        remainingAmount: summary.remainingBalance,
        customerAddress: `${summary.customer.address}, ${summary.customer.city}`,
        dueDate: summary.latestDueDate,
        businessName,
      })
    );
    setCopied(false);
    setLaunchFeedback(null);
  }, [open, summary, businessName]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || !summary) return null;

  const mobileValidation = validateIndianMobile(mobileInput);
  const waUrl = mobileValidation.valid
    ? buildWhatsAppUrl(mobileValidation.whatsappNumber, message)
    : '';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setLaunchFeedback('Unable to copy automatically. Please select the text and copy manually.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#071224]/60 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wa-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-2xl border border-slate-200 bg-white shadow-xl sm:rounded-xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-[#15803D] px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <h2 id="wa-modal-title" className="text-base font-semibold">
                WhatsApp Payment Reminder
              </h2>
              <p className="text-xs text-emerald-100">
                Review carefully before opening WhatsApp. Nothing is sent automatically.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close WhatsApp reminder"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-emerald-100 hover:bg-white/15 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <div>
            <label htmlFor="wa-mobile" className="block text-sm font-medium text-[#0B1B34]">
              Customer WhatsApp Number
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <span className="inline-flex min-h-[42px] items-center rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-sm text-slate-600">
                +91
              </span>
              <input
                id="wa-mobile"
                type="tel"
                inputMode="numeric"
                value={mobileInput}
                onChange={(e) => {
                  setMobileInput(e.target.value);
                  setLaunchFeedback(null);
                }}
                className="min-h-[42px] flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-[#0B1B34] outline-none tabular-nums focus:border-[#15803D] focus:ring-2 focus:ring-[#15803D]/15"
              />
            </div>
            {!mobileValidation.valid && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {mobileValidation.error}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="wa-message" className="block text-sm font-medium text-[#0B1B34]">
                Hindi Message Preview (Editable)
              </label>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1B34] hover:text-[#15803D]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy Message
                  </>
                )}
              </button>
            </div>
            <textarea
              id="wa-message"
              rows={14}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="font-hindi mt-1.5 w-full rounded-lg border border-slate-300 bg-[#F8FAFC] p-3.5 text-sm leading-6 text-[#0B1B34] outline-none focus:border-[#15803D] focus:bg-white focus:ring-2 focus:ring-[#15803D]/15"
            />
          </div>

          {launchFeedback && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900">
              {launchFeedback}
            </p>
          )}

          <p className="text-xs text-slate-500">
            Clicking Open WhatsApp launches the chat for{' '}
            <span className="font-medium text-[#0B1B34]">{summary.customer.fullName}</span> with this
            message pre-filled so you can review and press Send manually. If WhatsApp is unavailable
            on this device, copy the message above.
          </p>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            {mobileValidation.valid ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  setLaunchFeedback(
                    'WhatsApp conversation link opened in a new tab. Review the message and press Send inside WhatsApp.'
                  )
                }
                className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#16A34A] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#15803D]"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                Open in WhatsApp
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex min-h-[42px] cursor-not-allowed items-center gap-2 whitespace-nowrap rounded-lg bg-slate-200 px-5 py-2 text-sm font-semibold text-slate-500"
              >
                Enter Valid Number
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
