import React, { useEffect, useState } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import type { SecuritySettings, StaffMember } from '../../types';
import anuragEmblem from '../../assets/images/anurag_app_emblem_1798375260543.jpg';

interface PinAuthModalProps {
  open: boolean;
  mode: 'lock-screen' | 'owner-auth';
  reason?: string;
  settings: SecuritySettings;
  staff: StaffMember[];
  onUnlock?: (role: 'OWNER' | 'STAFF', userName: string, staffId: string | null) => void;
  onOwnerAuthorized?: () => void;
  onCancel?: () => void;
}

export const PinAuthModal: React.FC<PinAuthModalProps> = ({
  open,
  mode,
  reason,
  settings,
  staff,
  onUnlock,
  onOwnerAuthorized,
  onCancel,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setPin('');
    setError('');
  }, [open]);

  if (!open) return null;

  const verifyPin = (candidate: string) => {
    if (mode === 'owner-auth') {
      if (candidate === settings.ownerPin) {
        onOwnerAuthorized?.();
      } else {
        setError('Incorrect Owner PIN. Authorization denied.');
        setPin('');
      }
      return;
    }

    if (candidate === settings.ownerPin) {
      onUnlock?.('OWNER', settings.ownerName, null);
      return;
    }

    const matchedStaff = staff.find((s) => s.active && s.pin === candidate);
    if (matchedStaff) {
      onUnlock?.('STAFF', matchedStaff.name, matchedStaff.id);
      return;
    }

    setError('Invalid 4-digit PIN. Please try again.');
    setPin('');
  };

  const handleDigit = (digit: string) => {
    if (pin.length >= 4) return;
    const next = pin + digit;
    setPin(next);
    setError('');
    if (next.length === 4) {
      window.setTimeout(() => verifyPin(next), 120);
    }
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 4) {
      setError('Enter a 4-digit PIN.');
      return;
    }
    verifyPin(pin);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${
        mode === 'lock-screen'
          ? 'bg-[#071224]'
          : 'bg-[#071224]/70 backdrop-blur-[2px]'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-auth-title"
    >
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            {mode === 'lock-screen' ? (
              <img
                src={anuragEmblem}
                alt="ANURAG emblem"
                referrerPolicy="no-referrer"
                className="h-11 w-11 rounded-xl object-cover"
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1B34] text-white">
                {mode === 'owner-auth' ? (
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Lock className="h-5 w-5" aria-hidden="true" />
                )}
              </div>
            )}
            <div>
              <h2 id="pin-auth-title" className="text-base font-bold text-[#0B1B34]">
                {mode === 'lock-screen' ? settings.appName : 'Owner Authorization'}
              </h2>
              <p className="text-xs text-slate-500">
                {mode === 'lock-screen'
                  ? settings.businessName
                  : 'Enter 4-digit Owner PIN'}
              </p>
            </div>
          </div>
          {mode === 'owner-auth' && onCancel && (
            <button
              type="button"
              onClick={onCancel}
              aria-label="Cancel authorization"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {reason && (
          <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900">
            {reason}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-5">
          <label htmlFor="pin-input" className="sr-only">
            Enter 4-digit PIN
          </label>
          <input
            id="pin-input"
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={pin}
            onChange={(e) => {
              const cleaned = e.target.value.replace(/\D/g, '').slice(0, 4);
              setPin(cleaned);
              setError('');
            }}
            placeholder="••••"
            className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] py-3 text-center font-mono text-2xl tracking-[0.65em] text-[#0B1B34] outline-none focus:border-[#0B1B34] focus:bg-white"
          />

          {error && (
            <p className="mt-2 text-center text-xs font-medium text-red-700" role="alert">
              {error}
            </p>
          )}

          <div className="mt-4 grid grid-cols-3 gap-2">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleDigit(digit)}
                className="min-h-[48px] rounded-lg border border-slate-200 bg-white font-mono text-lg font-semibold text-[#0B1B34] transition-colors hover:bg-slate-50 active:bg-slate-100"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setPin('');
                setError('');
              }}
              className="min-h-[48px] rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => handleDigit('0')}
              className="min-h-[48px] rounded-lg border border-slate-200 bg-white font-mono text-lg font-semibold text-[#0B1B34] transition-colors hover:bg-slate-50 active:bg-slate-100"
            >
              0
            </button>
            <button
              type="button"
              onClick={handleBackspace}
              aria-label="Backspace"
              className="min-h-[48px] rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Delete
            </button>
          </div>

          <button
            type="submit"
            className="mt-4 min-h-[44px] w-full rounded-lg bg-[#0B1B34] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#13284A]"
          >
            {mode === 'lock-screen' ? 'Unlock Ledger' : 'Authorize Action'}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-slate-500">
          {mode === 'lock-screen'
            ? settings.ownerPin === '1234'
              ? 'Default Owner PIN: 1234'
              : 'Enter your configured Owner or Staff PIN.'
            : 'Staff members require Owner PIN to delete records.'}
        </p>
      </div>
    </div>
  );
};
