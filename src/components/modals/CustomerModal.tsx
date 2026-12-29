import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Customer } from '../../types';
import { validateIndianMobile } from '../../utils/ledger';

interface CustomerModalProps {
  open: boolean;
  editingCustomer: Customer | null;
  generatedCustomerId: string;
  onClose: () => void;
  onSave: (data: {
    id: string;
    fullName: string;
    mobile: string;
    address: string;
    city: string;
    vehicleNumber: string;
    notes: string;
  }) => void;
}

export const CustomerModal: React.FC<CustomerModalProps> = ({
  open,
  editingCustomer,
  generatedCustomerId,
  onClose,
  onSave,
}) => {
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    if (editingCustomer) {
      setFullName(editingCustomer.fullName);
      setMobile(editingCustomer.mobile);
      setAddress(editingCustomer.address);
      setCity(editingCustomer.city);
      setVehicleNumber(editingCustomer.vehicleNumber);
      setNotes(editingCustomer.notes);
    } else {
      setFullName('');
      setMobile('');
      setAddress('');
      setCity('');
      setVehicleNumber('');
      setNotes('');
    }
    setErrors({});
  }, [open, editingCustomer]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const customerId = editingCustomer ? editingCustomer.id : generatedCustomerId;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!fullName.trim()) {
      nextErrors.fullName = 'Customer full name is required.';
    }
    const mobileCheck = validateIndianMobile(mobile);
    if (!mobileCheck.valid) {
      nextErrors.mobile = mobileCheck.error || 'Enter a valid 10-digit mobile number.';
    }
    if (!address.trim()) {
      nextErrors.address = 'Full address is required.';
    }
    if (!city.trim()) {
      nextErrors.city = 'Village or city is required.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave({
      id: customerId,
      fullName: fullName.trim(),
      mobile: mobileCheck.digits,
      address: address.trim(),
      city: city.trim(),
      vehicleNumber: vehicleNumber.trim().toUpperCase(),
      notes: notes.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#071224]/60 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-2xl border border-slate-200 bg-white shadow-xl sm:rounded-xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <h2 id="customer-modal-title" className="text-lg font-semibold text-[#0B1B34]">
              {editingCustomer ? 'Edit Customer' : 'Add New Customer'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Customer ID:{' '}
              <span className="font-mono font-semibold text-[#0B1B34] tabular-nums">
                {customerId}
              </span>
              <span aria-hidden="true"> · </span>
              Auto-generated
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customer form"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="cust-name" className="block text-sm font-medium text-[#0B1B34]">
                Customer Full Name <span className="text-red-700">*</span>
              </label>
              <input
                id="cust-name"
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }));
                }}
                placeholder="e.g. Ramesh Kumar Patel"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1B34] outline-none transition-colors focus:border-[#0B1B34] focus:ring-2 focus:ring-[#0B1B34]/15"
              />
              {errors.fullName && (
                <p className="mt-1 text-xs font-medium text-red-700">{errors.fullName}</p>
              )}
            </div>

            <div>
              <label htmlFor="cust-mobile" className="block text-sm font-medium text-[#0B1B34]">
                Mobile Number <span className="text-red-700">*</span>
              </label>
              <input
                id="cust-mobile"
                type="tel"
                inputMode="numeric"
                value={mobile}
                onChange={(e) => {
                  setMobile(e.target.value);
                  if (errors.mobile) setErrors((prev) => ({ ...prev, mobile: '' }));
                }}
                placeholder="10-digit WhatsApp number"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-[#0B1B34] outline-none transition-colors tabular-nums focus:border-[#0B1B34] focus:ring-2 focus:ring-[#0B1B34]/15"
              />
              {errors.mobile && (
                <p className="mt-1 text-xs font-medium text-red-700">{errors.mobile}</p>
              )}
            </div>

            <div>
              <label htmlFor="cust-vehicle" className="block text-sm font-medium text-[#0B1B34]">
                Vehicle Number <span className="font-normal text-slate-500">(Optional)</span>
              </label>
              <input
                id="cust-vehicle"
                type="text"
                value={vehicleNumber}
                onChange={(e) => setVehicleNumber(e.target.value)}
                placeholder="e.g. UP65 CT 4421"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm uppercase text-[#0B1B34] outline-none transition-colors focus:border-[#0B1B34] focus:ring-2 focus:ring-[#0B1B34]/15"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="cust-address" className="block text-sm font-medium text-[#0B1B34]">
                Full Address <span className="text-red-700">*</span>
              </label>
              <input
                id="cust-address"
                type="text"
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  if (errors.address) setErrors((prev) => ({ ...prev, address: '' }));
                }}
                placeholder="House / Street / Landmark"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1B34] outline-none transition-colors focus:border-[#0B1B34] focus:ring-2 focus:ring-[#0B1B34]/15"
              />
              {errors.address && (
                <p className="mt-1 text-xs font-medium text-red-700">{errors.address}</p>
              )}
            </div>

            <div>
              <label htmlFor="cust-city" className="block text-sm font-medium text-[#0B1B34]">
                Village / City <span className="text-red-700">*</span>
              </label>
              <input
                id="cust-city"
                type="text"
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  if (errors.city) setErrors((prev) => ({ ...prev, city: '' }));
                }}
                placeholder="e.g. Varanasi"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1B34] outline-none transition-colors focus:border-[#0B1B34] focus:ring-2 focus:ring-[#0B1B34]/15"
              />
              {errors.city && (
                <p className="mt-1 text-xs font-medium text-red-700">{errors.city}</p>
              )}
            </div>

            <div>
              <label htmlFor="cust-id-readonly" className="block text-sm font-medium text-[#0B1B34]">
                Customer ID
              </label>
              <input
                id="cust-id-readonly"
                type="text"
                readOnly
                value={customerId}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 font-mono text-sm font-medium text-slate-600 tabular-nums"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="cust-notes" className="block text-sm font-medium text-[#0B1B34]">
                Customer Notes
              </label>
              <textarea
                id="cust-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Vehicle model, credit preference, reminder notes..."
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1B34] outline-none transition-colors focus:border-[#0B1B34] focus:ring-2 focus:ring-[#0B1B34]/15"
              />
            </div>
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
              className="min-h-[42px] whitespace-nowrap rounded-lg bg-[#15803D] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#166534]"
            >
              {editingCustomer ? 'Save Changes' : 'Save Customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
