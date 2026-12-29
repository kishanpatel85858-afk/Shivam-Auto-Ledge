import React, { useRef, useState } from 'react';
import {
  Download,
  Lock,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
  UserCheck,
} from 'lucide-react';
import type { LedgerData, SecuritySettings, StaffMember } from '../types';
import { validateIndianMobile } from '../utils/ledger';
import { exportJsonBackupFile, isValidLedgerBackup } from '../utils/storage';
import workshopBanner from '../assets/images/shivam_auto_workshop_1798375263522.jpg';

interface SecuritySettingsViewProps {
  data: LedgerData;
  onUpdateSettings: (next: Partial<SecuritySettings>) => void;
  onAddStaff: (staff: Omit<StaffMember, 'id' | 'addedAt'>) => void;
  onToggleStaffActive: (staffId: string) => void;
  onDeleteStaff: (staffId: string, name: string) => void;
  onRestoreBackup: (restored: LedgerData) => void;
  onResetDemoData: () => void;
  onRequestOwnerAuth: (reason: string, action: () => void) => void;
  onLockApp: () => void;
  onNotify: (msg: string, tone?: 'success' | 'error') => void;
}

export const SecuritySettingsView: React.FC<SecuritySettingsViewProps> = ({
  data,
  onUpdateSettings,
  onAddStaff,
  onToggleStaffActive,
  onDeleteStaff,
  onRestoreBackup,
  onResetDemoData,
  onRequestOwnerAuth,
  onLockApp,
  onNotify,
}) => {
  const { settings, staff } = data;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [newOwnerPin, setNewOwnerPin] = useState(settings.ownerPin);
  const [ownerNameInput, setOwnerNameInput] = useState(settings.ownerName);
  const [ownerMobileInput, setOwnerMobileInput] = useState(settings.ownerMobile);
  const [shopAddressInput, setShopAddressInput] = useState(settings.shopAddress);

  const [staffName, setStaffName] = useState('');
  const [staffMobile, setStaffMobile] = useState('');
  const [staffPin, setStaffPin] = useState('');
  const [staffError, setStaffError] = useState('');

  const handleSaveSecurity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(newOwnerPin)) {
      onNotify('Owner PIN must be exactly 4 digits.', 'error');
      return;
    }
    const mobileRes = validateIndianMobile(ownerMobileInput);
    if (!mobileRes.valid) {
      onNotify(mobileRes.error || 'Enter a valid business mobile number.', 'error');
      return;
    }
    onRequestOwnerAuth('Enter current Owner PIN to update business & security settings.', () => {
      onUpdateSettings({
        ownerPin: newOwnerPin,
        ownerName: ownerNameInput.trim() || settings.ownerName,
        ownerMobile: mobileRes.digits,
        shopAddress: shopAddressInput.trim() || settings.shopAddress,
      });
      onNotify('Security & business settings saved.');
    });
  };

  const handleCreateStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName.trim()) {
      setStaffError('Staff full name is required.');
      return;
    }
    const m = validateIndianMobile(staffMobile);
    if (!m.valid) {
      setStaffError(m.error || 'Enter a valid 10-digit mobile number.');
      return;
    }
    if (!/^\d{4}$/.test(staffPin)) {
      setStaffError('Staff PIN must be exactly 4 digits.');
      return;
    }
    setStaffError('');
    onRequestOwnerAuth('Owner PIN required to add a staff member.', () => {
      onAddStaff({
        name: staffName.trim(),
        mobile: m.digits,
        pin: staffPin,
        active: true,
      });
      setStaffName('');
      setStaffMobile('');
      setStaffPin('');
      onNotify('Staff account added.');
    });
  };

  const handleBackupFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      if (!isValidLedgerBackup(parsed)) {
        onNotify('Invalid backup file format. Choose an ANURAG JSON backup.', 'error');
        return;
      }
      onRequestOwnerAuth('Owner PIN required to restore database backup.', () => {
        onRestoreBackup(parsed);
        onNotify('Backup restored successfully.');
      });
    } catch {
      onNotify('Could not read the selected backup file.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Business Showcase Header */}
      <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-[#0B1B34]">
        <img
          src={workshopBanner}
          alt="Shivam Automobiles workshop storefront"
          referrerPolicy="no-referrer"
          className="h-44 w-full object-cover opacity-55 sm:h-52"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071224]/95 via-[#0B1B34]/60 to-transparent" />
        <div className="absolute right-0 bottom-0 left-0 flex flex-col gap-3 p-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium tracking-wider text-emerald-300">
              {settings.appName} · Local Offline Database
            </p>
            <h2 className="mt-1 text-2xl font-bold text-white">{settings.businessName}</h2>
            <p className="mt-0.5 text-sm text-slate-200">{settings.shopAddress}</p>
          </div>
          <button
            type="button"
            onClick={onLockApp}
            className="inline-flex min-h-[40px] w-fit items-center gap-2 whitespace-nowrap rounded-lg bg-white px-4 py-2 text-xs font-bold text-[#0B1B34] hover:bg-slate-100"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            Lock App Now
          </button>
        </div>
      </div>

      {/* Active Role Switcher */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-[#0B1B34]">Active Access Role</h3>
            <p className="mt-0.5 text-sm text-slate-500">
              Currently signed in as{' '}
              <span className="font-semibold text-[#0B1B34]">{settings.activeUserName}</span> (
              {settings.activeRole}).
              {settings.activeRole === 'STAFF'
                ? ' Deleting customers or financial records requires Owner PIN approval.'
                : ' Full administrative access enabled.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                if (settings.activeRole === 'OWNER') return;
                onRequestOwnerAuth('Enter Owner PIN to switch back to Owner role.', () => {
                  onUpdateSettings({
                    activeRole: 'OWNER',
                    activeUserName: settings.ownerName,
                    activeStaffId: null,
                  });
                  onNotify('Switched to Owner access.');
                });
              }}
              className={`inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold ${
                settings.activeRole === 'OWNER'
                  ? 'bg-[#0B1B34] text-white'
                  : 'border border-slate-300 bg-white text-[#0B1B34] hover:bg-slate-50'
              }`}
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Owner Mode
            </button>

            {staff
              .filter((s) => s.active)
              .slice(0, 2)
              .map((member) => (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => {
                    onUpdateSettings({
                      activeRole: 'STAFF',
                      activeUserName: member.name,
                      activeStaffId: member.id,
                    });
                    onNotify(`Switched to Staff mode (${member.name}).`);
                  }}
                  className={`inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold ${
                    settings.activeRole === 'STAFF' && settings.activeStaffId === member.id
                      ? 'bg-[#15803D] text-white'
                      : 'border border-slate-300 bg-white text-[#0B1B34] hover:bg-slate-50'
                  }`}
                >
                  <UserCheck className="h-4 w-4" aria-hidden="true" />
                  Staff: {member.name}
                </button>
              ))}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Owner PIN & Business Profile */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="text-base font-semibold text-[#0B1B34]">Owner PIN &amp; Shop Details</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Protect financial deletions and staff configuration with a 4-digit Owner PIN.
          </p>

          <form onSubmit={handleSaveSecurity} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="sec-owner-name" className="block text-xs font-medium text-slate-700">
                  Owner Name
                </label>
                <input
                  id="sec-owner-name"
                  type="text"
                  value={ownerNameInput}
                  onChange={(e) => setOwnerNameInput(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-[#0B1B34]"
                />
              </div>
              <div>
                <label htmlFor="sec-owner-mobile" className="block text-xs font-medium text-slate-700">
                  Shop Mobile Number
                </label>
                <input
                  id="sec-owner-mobile"
                  type="tel"
                  value={ownerMobileInput}
                  onChange={(e) => setOwnerMobileInput(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 px-3 font-mono text-sm outline-none tabular-nums focus:border-[#0B1B34]"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="sec-shop-addr" className="block text-xs font-medium text-slate-700">
                  Shop Address (Shown on Receipts)
                </label>
                <input
                  id="sec-shop-addr"
                  type="text"
                  value={shopAddressInput}
                  onChange={(e) => setShopAddressInput(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-[#0B1B34]"
                />
              </div>
              <div>
                <label htmlFor="sec-owner-pin" className="block text-xs font-medium text-slate-700">
                  Owner 4-Digit PIN
                </label>
                <input
                  id="sec-owner-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={newOwnerPin}
                  onChange={(e) => setNewOwnerPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 px-3 font-mono text-sm tracking-widest outline-none focus:border-[#0B1B34]"
                />
              </div>
              <div className="flex items-end pb-2">
                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={settings.requirePinOnLaunch}
                    onChange={(e) => {
                      const nextVal = e.target.checked;
                      onRequestOwnerAuth('Owner PIN required to change startup lock setting.', () => {
                        onUpdateSettings({ requirePinOnLaunch: nextVal });
                        onNotify(nextVal ? 'PIN lock enabled on launch.' : 'PIN lock on launch disabled.');
                      });
                    }}
                    className="h-4 w-4 rounded border-slate-300 accent-[#15803D]"
                  />
                  Require PIN on app open
                </label>
              </div>
            </div>

            <button
              type="submit"
              className="min-h-[40px] rounded-lg bg-[#0B1B34] px-4 py-2 text-sm font-semibold text-white hover:bg-[#13284A]"
            >
              Save Security Settings
            </button>
          </form>
        </section>

        {/* Staff Management */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="text-base font-semibold text-[#0B1B34]">Staff Access Management</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Staff can add customers, add purchases, collect payments, and send WhatsApp reminders.
          </p>

          <ul className="mt-4 divide-y divide-slate-100 rounded-lg border border-slate-200">
            {staff.length === 0 ? (
              <li className="p-4 text-xs text-slate-500">No staff accounts added yet.</li>
            ) : (
              staff.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#0B1B34]">{m.name}</p>
                    <p className="font-mono text-xs text-slate-500 tabular-nums">
                      {m.mobile} · {m.active ? 'Active' : 'Disabled'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onRequestOwnerAuth('Owner PIN required to update staff status.', () => {
                          onToggleStaffActive(m.id);
                        })
                      }
                      className="min-h-[32px] rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      {m.active ? 'Disable' : 'Enable'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteStaff(m.id, m.name)}
                      aria-label={`Remove staff ${m.name}`}
                      className="flex min-h-[32px] min-w-[32px] items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))
            )}
          </ul>

          <form onSubmit={handleCreateStaff} className="mt-4 space-y-3 border-t border-slate-100 pt-4">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label htmlFor="new-staff-name" className="block text-xs font-medium text-slate-600">
                  Staff Name
                </label>
                <input
                  id="new-staff-name"
                  type="text"
                  placeholder="Full name"
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-[#0B1B34]"
                />
              </div>
              <div>
                <label htmlFor="new-staff-mobile" className="block text-xs font-medium text-slate-600">
                  Mobile Number
                </label>
                <input
                  id="new-staff-mobile"
                  type="tel"
                  placeholder="10-digit mobile"
                  value={staffMobile}
                  onChange={(e) => setStaffMobile(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 px-3 font-mono text-sm outline-none tabular-nums focus:border-[#0B1B34]"
                />
              </div>
            </div>
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
              <div className="sm:w-44">
                <label htmlFor="new-staff-pin" className="block text-xs font-medium text-slate-600">
                  Login PIN (4 Digits)
                </label>
                <input
                  id="new-staff-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="e.g. 5678"
                  value={staffPin}
                  onChange={(e) => setStaffPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 px-3 font-mono text-sm tracking-widest outline-none focus:border-[#0B1B34]"
                />
              </div>
              <button
                type="submit"
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#15803D] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#166534] sm:flex-1"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Staff Member
              </button>
            </div>
            {staffError && (
              <p className="text-xs font-medium text-red-700">{staffError}</p>
            )}
          </form>
        </section>
      </div>

      {/* Backup & Restore */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-[#0B1B34]">Offline Backup &amp; Restore</h3>
            <p className="mt-0.5 text-sm text-slate-500">
              All data is stored locally in your browser/device. Download regular JSON backups for safety.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                exportJsonBackupFile(data);
                onNotify('JSON backup file downloaded.');
              }}
              className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#0B1B34] px-4 py-2 text-sm font-semibold text-white hover:bg-[#13284A]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download Backup
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-[#0B1B34] hover:bg-slate-50"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Restore Backup
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleBackupFileSelected}
              className="hidden"
            />
            <button
              type="button"
              onClick={onResetDemoData}
              className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset Sample Data
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
