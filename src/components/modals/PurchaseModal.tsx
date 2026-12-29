import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Customer, PaymentMethod } from '../../types';
import { calculateRemainingAmount, formatINR, getTodayISO } from '../../utils/ledger';

interface PurchaseModalProps {
  open: boolean;
  customers: Customer[];
  defaultCustomerId?: string;
  onClose: () => void;
  onSave: (data: {
    customerId: string;
    productName: string;
    description: string;
    quantity: number;
    totalPrice: number;
    amountPaid: number;
    paymentMethod: PaymentMethod;
    purchaseDate: string;
    dueDate: string;
  }) => void;
}

export const PurchaseModal: React.FC<PurchaseModalProps> = ({
  open,
  customers,
  defaultCustomerId,
  onClose,
  onSave,
}) => {
  const [customerId, setCustomerId] = useState('');
  const [productName, setProductName] = useState('');
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [totalPrice, setTotalPrice] = useState('');
  const [amountPaid, setAmountPaid] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [purchaseDate, setPurchaseDate] = useState(getTodayISO());
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 15);
    return getTodayISO(d);
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setCustomerId(defaultCustomerId || customers[0]?.id || '');
    setProductName('');
    setDescription('');
    setQuantity('1');
    setTotalPrice('');
    setAmountPaid('0');
    setPaymentMethod('Cash');
    const today = getTodayISO();
    const d = new Date();
    d.setDate(d.getDate() + 15);
    setPurchaseDate(today);
    setDueDate(getTodayISO(d));
    setErrors({});
  }, [open, defaultCustomerId, customers]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const numTotal = Number.parseFloat(totalPrice) || 0;
  const numPaid = Number.parseFloat(amountPaid) || 0;
  const remaining = calculateRemainingAmount(numTotal, numPaid);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!customerId) nextErrors.customerId = 'Please select a customer.';
    if (!productName.trim()) nextErrors.productName = 'Product / item name is required.';
    const qty = Number.parseInt(quantity, 10);
    if (!Number.isFinite(qty) || qty < 1) nextErrors.quantity = 'Quantity must be at least 1.';
    if (!Number.isFinite(numTotal) || numTotal <= 0) {
      nextErrors.totalPrice = 'Enter a valid total price greater than 0.';
    }
    if (numPaid < 0) {
      nextErrors.amountPaid = 'Amount paid cannot be negative.';
    } else if (numPaid > numTotal) {
      nextErrors.amountPaid = 'Amount paid cannot exceed total price.';
    }
    if (!purchaseDate) nextErrors.purchaseDate = 'Purchase date is required.';
    if (remaining > 0 && !dueDate) nextErrors.dueDate = 'Payment due date is required for udhaar.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave({
      customerId,
      productName: productName.trim(),
      description: description.trim(),
      quantity: qty,
      totalPrice: Math.round(numTotal * 100) / 100,
      amountPaid: Math.round(numPaid * 100) / 100,
      paymentMethod,
      purchaseDate,
      dueDate: dueDate || purchaseDate,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#071224]/60 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="purchase-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-2xl border border-slate-200 bg-white shadow-xl sm:rounded-xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <h2 id="purchase-modal-title" className="text-lg font-semibold text-[#0B1B34]">
              Add Udhaar / Purchase
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Remaining balance updates automatically in the customer ledger.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close purchase form"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="pur-customer" className="block text-sm font-medium text-[#0B1B34]">
                Select Customer <span className="text-red-700">*</span>
              </label>
              <select
                id="pur-customer"
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1B34] outline-none focus:border-[#0B1B34] focus:ring-2 focus:ring-[#0B1B34]/15"
              >
                <option value="">Choose a customer...</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName} ({c.id} · {c.mobile})
                  </option>
                ))}
              </select>
              {errors.customerId && (
                <p className="mt-1 text-xs font-medium text-red-700">{errors.customerId}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="pur-product" className="block text-sm font-medium text-[#0B1B34]">
                Product / Item Name <span className="text-red-700">*</span>
              </label>
              <input
                id="pur-product"
                type="text"
                value={productName}
                onChange={(e) => {
                  setProductName(e.target.value);
                  if (errors.productName) setErrors((p) => ({ ...p, productName: '' }));
                }}
                placeholder="e.g. Castrol Engine Oil 5L, MRF Tyre, Battery"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1B34] outline-none focus:border-[#0B1B34] focus:ring-2 focus:ring-[#0B1B34]/15"
              />
              {errors.productName && (
                <p className="mt-1 text-xs font-medium text-red-700">{errors.productName}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="pur-desc" className="block text-sm font-medium text-[#0B1B34]">
                Product Description
              </label>
              <input
                id="pur-desc"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brand, grade, serial/warranty note"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1B34] outline-none focus:border-[#0B1B34] focus:ring-2 focus:ring-[#0B1B34]/15"
              />
            </div>

            <div>
              <label htmlFor="pur-qty" className="block text-sm font-medium text-[#0B1B34]">
                Quantity <span className="text-red-700">*</span>
              </label>
              <input
                id="pur-qty"
                type="number"
                min={1}
                step={1}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-[#0B1B34] outline-none tabular-nums focus:border-[#0B1B34] focus:ring-2 focus:ring-[#0B1B34]/15"
              />
              {errors.quantity && (
                <p className="mt-1 text-xs font-medium text-red-700">{errors.quantity}</p>
              )}
            </div>

            <div>
              <label htmlFor="pur-total" className="block text-sm font-medium text-[#0B1B34]">
                Total Price (₹) <span className="text-red-700">*</span>
              </label>
              <input
                id="pur-total"
                type="number"
                min={0}
                step="0.01"
                value={totalPrice}
                onChange={(e) => {
                  setTotalPrice(e.target.value);
                  if (errors.totalPrice) setErrors((p) => ({ ...p, totalPrice: '' }));
                }}
                placeholder="0"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-[#0B1B34] outline-none tabular-nums focus:border-[#0B1B34] focus:ring-2 focus:ring-[#0B1B34]/15"
              />
              {errors.totalPrice && (
                <p className="mt-1 text-xs font-medium text-red-700">{errors.totalPrice}</p>
              )}
            </div>

            <div>
              <label htmlFor="pur-paid" className="block text-sm font-medium text-[#0B1B34]">
                Amount Already Paid (₹)
              </label>
              <input
                id="pur-paid"
                type="number"
                min={0}
                step="0.01"
                value={amountPaid}
                onChange={(e) => {
                  setAmountPaid(e.target.value);
                  if (errors.amountPaid) setErrors((p) => ({ ...p, amountPaid: '' }));
                }}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-[#0B1B34] outline-none tabular-nums focus:border-[#0B1B34] focus:ring-2 focus:ring-[#0B1B34]/15"
              />
              {errors.amountPaid && (
                <p className="mt-1 text-xs font-medium text-red-700">{errors.amountPaid}</p>
              )}
            </div>

            <div>
              <label htmlFor="pur-method" className="block text-sm font-medium text-[#0B1B34]">
                Payment Method (if paid)
              </label>
              <select
                id="pur-method"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1B34] outline-none focus:border-[#0B1B34] focus:ring-2 focus:ring-[#0B1B34]/15"
              >
                <option value="Cash">Cash</option>
                <option value="UPI">UPI</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Card">Card</option>
                <option value="Cheque">Cheque</option>
              </select>
            </div>

            <div>
              <label htmlFor="pur-date" className="block text-sm font-medium text-[#0B1B34]">
                Purchase Date <span className="text-red-700">*</span>
              </label>
              <input
                id="pur-date"
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-[#0B1B34] outline-none tabular-nums focus:border-[#0B1B34] focus:ring-2 focus:ring-[#0B1B34]/15"
              />
            </div>

            <div>
              <label htmlFor="pur-due" className="block text-sm font-medium text-[#0B1B34]">
                Payment Due Date
              </label>
              <input
                id="pur-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-[#0B1B34] outline-none tabular-nums focus:border-[#0B1B34] focus:ring-2 focus:ring-[#0B1B34]/15"
              />
              {errors.dueDate && (
                <p className="mt-1 text-xs font-medium text-red-700">{errors.dueDate}</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-[#F4F6F9] px-4 py-3">
            <div>
              <p className="text-xs font-medium text-slate-600">
                Remaining Amount (Total Price − Amount Paid)
              </p>
              <p className="text-xs text-slate-500 tabular-nums">
                {formatINR(numTotal)} − {formatINR(numPaid)}
              </p>
            </div>
            <p
              data-testid="purchase-remaining-preview"
              className={`font-mono text-xl font-bold tabular-nums ${
                remaining > 0 ? 'text-red-700' : remaining === 0 ? 'text-[#15803D]' : 'text-red-700'
              }`}
            >
              {formatINR(Math.max(0, remaining))}
            </p>
          </div>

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
              className="min-h-[42px] whitespace-nowrap rounded-lg bg-[#0B1B34] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#13284A]"
            >
              Save Purchase
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
