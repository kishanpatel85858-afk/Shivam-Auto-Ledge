import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Lock, Plus } from 'lucide-react';
import anuragEmblem from './assets/images/anurag_app_emblem_1798375260543.jpg';
import type {
  AppView,
  Customer,
  CustomerSummary,
  LedgerData,
  Payment,
  PaymentMethod,
  Purchase,
  SecuritySettings,
  StaffMember,
} from './types';
import {
  buildCustomerSummaries,
  buildTransactionFeed,
  calculateDashboardMetrics,
  calculateRemainingAmount,
  generateNextCustomerId,
  generateNextReceiptNumber,
} from './utils/ledger';
import {
  createInitialSeedData,
  loadLedgerData,
  saveLedgerData,
} from './utils/storage';
import { SidebarNav } from './components/SidebarNav';
import { DashboardView } from './components/DashboardView';
import { CustomersView } from './components/CustomersView';
import { CustomerDetailView } from './components/CustomerDetailView';
import { ReportsView } from './components/ReportsView';
import { SecuritySettingsView } from './components/SecuritySettingsView';
import { CustomerModal } from './components/modals/CustomerModal';
import { PurchaseModal } from './components/modals/PurchaseModal';
import { PaymentModal } from './components/modals/PaymentModal';
import { ReceiptModal } from './components/modals/ReceiptModal';
import { WhatsAppModal } from './components/modals/WhatsAppModal';
import { PinAuthModal } from './components/modals/PinAuthModal';
import { ConfirmDialog } from './components/modals/ConfirmDialog';

export default function App() {
  const [ledger, setLedger] = useState<LedgerData>(() => loadLedgerData());
  const [isLocked, setIsLocked] = useState<boolean>(
    () => loadLedgerData().settings.requirePinOnLaunch
  );
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  // Modals
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [purchaseModalOpen, setPurchaseModalOpen] = useState(false);
  const [purchaseDefaultCustomerId, setPurchaseDefaultCustomerId] = useState<string | undefined>();
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentDefaultCustomerId, setPaymentDefaultCustomerId] = useState<string | undefined>();
  const [receiptPaymentId, setReceiptPaymentId] = useState<string | null>(null);
  const [whatsAppSummary, setWhatsAppSummary] = useState<CustomerSummary | null>(null);

  // Owner Authorization Gate for Staff-restricted actions
  const [ownerAuthRequest, setOwnerAuthRequest] = useState<{
    reason: string;
    onAuthorized: () => void;
  } | null>(null);

  // Delete Confirmation Dialog
  const [confirmState, setConfirmState] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    onConfirm: () => void;
  } | null>(null);

  // Toast feedback
  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'error' } | null>(null);

  const notify = useCallback((message: string, tone: 'success' | 'error' = 'success') => {
    setToast({ message, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Persist offline-first whenever ledger state changes
  useEffect(() => {
    saveLedgerData(ledger);
  }, [ledger]);

  const summaries = useMemo(
    () => buildCustomerSummaries(ledger.customers, ledger.purchases, ledger.payments),
    [ledger.customers, ledger.purchases, ledger.payments]
  );

  const metrics = useMemo(
    () => calculateDashboardMetrics(summaries, ledger.payments),
    [summaries, ledger.payments]
  );

  const allTransactions = useMemo(
    () => buildTransactionFeed(ledger.customers, ledger.purchases, ledger.payments),
    [ledger.customers, ledger.purchases, ledger.payments]
  );

  const selectedSummary = useMemo(
    () => summaries.find((s) => s.customer.id === selectedCustomerId) ?? null,
    [summaries, selectedCustomerId]
  );

  const selectedCustomerTransactions = useMemo(
    () =>
      selectedCustomerId
        ? buildTransactionFeed(
            ledger.customers,
            ledger.purchases,
            ledger.payments,
            selectedCustomerId
          )
        : [],
    [ledger.customers, ledger.purchases, ledger.payments, selectedCustomerId]
  );

  const receiptPayment = useMemo(
    () => ledger.payments.find((p) => p.id === receiptPaymentId) ?? null,
    [ledger.payments, receiptPaymentId]
  );

  const receiptCustomer = useMemo(
    () =>
      receiptPayment
        ? ledger.customers.find((c) => c.id === receiptPayment.customerId) ?? null
        : null,
    [ledger.customers, receiptPayment]
  );

  const receiptRemainingAfter = useMemo(() => {
    if (!receiptPayment) return 0;
    return summaries.find((s) => s.customer.id === receiptPayment.customerId)?.remainingBalance ?? 0;
  }, [receiptPayment, summaries]);

  const runWithOwnerAuth = useCallback(
    (reason: string, action: () => void) => {
      if (ledger.settings.activeRole === 'OWNER') {
        action();
      } else {
        setOwnerAuthRequest({ reason, onAuthorized: action });
      }
    },
    [ledger.settings.activeRole]
  );

  const actorLabel = `${ledger.settings.activeUserName} (${
    ledger.settings.activeRole === 'OWNER' ? 'Owner' : 'Staff'
  })`;

  // Handlers
  const handleOpenCustomer = (customerId: string) => {
    setSelectedCustomerId(customerId);
    setActiveView('customer-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveCustomer = (payload: {
    id: string;
    fullName: string;
    mobile: string;
    address: string;
    city: string;
    vehicleNumber: string;
    notes: string;
  }) => {
    const now = new Date().toISOString();
    setLedger((prev) => {
      const exists = prev.customers.some((c) => c.id === payload.id);
      if (exists) {
        return {
          ...prev,
          customers: prev.customers.map((c) =>
            c.id === payload.id ? { ...c, ...payload, updatedAt: now } : c
          ),
        };
      }
      const nextCustomer: Customer = {
        ...payload,
        createdAt: now,
        updatedAt: now,
      };
      return {
        ...prev,
        customers: [nextCustomer, ...prev.customers],
      };
    });
    setCustomerModalOpen(false);
    setEditingCustomer(null);
    notify(editingCustomer ? 'Customer updated.' : `Customer ${payload.id} saved.`);
  };

  const handleRequestDeleteCustomer = (customer: Customer) => {
    runWithOwnerAuth(
      `Staff accounts require Owner PIN authorization to delete customer ${customer.fullName}.`,
      () => {
        setConfirmState({
          title: `Delete ${customer.fullName}?`,
          message: `This will permanently remove ${customer.fullName} (${customer.id}) along with all linked purchases and payment receipts.`,
          confirmLabel: 'Delete Customer',
          onConfirm: () => {
            setLedger((prev) => ({
              ...prev,
              customers: prev.customers.filter((c) => c.id !== customer.id),
              purchases: prev.purchases.filter((p) => p.customerId !== customer.id),
              payments: prev.payments.filter((p) => p.customerId !== customer.id),
            }));
            setConfirmState(null);
            setSelectedCustomerId(null);
            setActiveView('customers');
            notify(`Deleted customer ${customer.fullName}.`);
          },
        });
      }
    );
  };

  const handleSavePurchase = (payload: {
    customerId: string;
    productName: string;
    description: string;
    quantity: number;
    totalPrice: number;
    amountPaid: number;
    paymentMethod: PaymentMethod;
    purchaseDate: string;
    dueDate: string;
  }) => {
    const now = new Date().toISOString();
    const purchaseId = `PUR-${Date.now()}`;
    const remaining = calculateRemainingAmount(payload.totalPrice, payload.amountPaid);

    const newPurchase: Purchase = {
      id: purchaseId,
      customerId: payload.customerId,
      productName: payload.productName,
      description: payload.description,
      quantity: payload.quantity,
      totalPrice: payload.totalPrice,
      amountPaidAtPurchase: payload.amountPaid,
      remainingAtPurchase: remaining,
      purchaseDate: payload.purchaseDate,
      dueDate: payload.dueDate,
      recordedBy: actorLabel,
      createdAt: now,
    };

    setLedger((prev) => {
      const nextPayments = [...prev.payments];
      if (payload.amountPaid > 0) {
        const receiptNumber = generateNextReceiptNumber(prev.payments, payload.purchaseDate);
        nextPayments.push({
          id: `PAY-${Date.now()}`,
          receiptNumber,
          customerId: payload.customerId,
          amount: payload.amountPaid,
          paymentDate: payload.purchaseDate,
          method: payload.paymentMethod,
          notes: `Advance for ${payload.productName}`,
          recordedBy: actorLabel,
          createdAt: now,
          isInitialDeposit: true,
          linkedPurchaseId: purchaseId,
        });
      }
      return {
        ...prev,
        customers: prev.customers.map((c) =>
          c.id === payload.customerId ? { ...c, updatedAt: now } : c
        ),
        purchases: [newPurchase, ...prev.purchases],
        payments: nextPayments,
      };
    });

    setPurchaseModalOpen(false);
    setPurchaseDefaultCustomerId(undefined);
    notify(`Purchase "${payload.productName}" saved.`);
  };

  const handleSavePayment = (payload: {
    customerId: string;
    amount: number;
    paymentDate: string;
    method: PaymentMethod;
    notes: string;
  }) => {
    const now = new Date().toISOString();
    const paymentId = `PAY-${Date.now()}`;

    setLedger((prev) => {
      const receiptNumber = generateNextReceiptNumber(prev.payments, payload.paymentDate);
      const nextPayment: Payment = {
        id: paymentId,
        receiptNumber,
        customerId: payload.customerId,
        amount: payload.amount,
        paymentDate: payload.paymentDate,
        method: payload.method,
        notes: payload.notes,
        recordedBy: actorLabel,
        createdAt: now,
      };
      return {
        ...prev,
        customers: prev.customers.map((c) =>
          c.id === payload.customerId ? { ...c, updatedAt: now } : c
        ),
        payments: [nextPayment, ...prev.payments],
      };
    });

    setPaymentModalOpen(false);
    setPaymentDefaultCustomerId(undefined);
    setReceiptPaymentId(paymentId);
    notify('Payment recorded and receipt generated.');
  };

  const handleRequestDeletePurchase = (purchaseId: string, label: string) => {
    runWithOwnerAuth(
      `Staff accounts require Owner PIN authorization to delete purchase "${label}".`,
      () => {
        setConfirmState({
          title: 'Delete Purchase Record?',
          message: `Remove "${label}" from the customer ledger? Any initial deposit payment linked to this purchase will also be removed.`,
          confirmLabel: 'Delete Purchase',
          onConfirm: () => {
            setLedger((prev) => ({
              ...prev,
              purchases: prev.purchases.filter((p) => p.id !== purchaseId),
              payments: prev.payments.filter((pay) => pay.linkedPurchaseId !== purchaseId),
            }));
            setConfirmState(null);
            notify(`Deleted purchase "${label}".`);
          },
        });
      }
    );
  };

  const handleRequestDeletePayment = (paymentId: string, label: string) => {
    runWithOwnerAuth(
      `Staff accounts require Owner PIN authorization to delete payment ${label}.`,
      () => {
        setConfirmState({
          title: 'Delete Payment Receipt?',
          message: `Remove receipt ${label}? The customer's remaining balance will increase accordingly.`,
          confirmLabel: 'Delete Payment',
          onConfirm: () => {
            setLedger((prev) => ({
              ...prev,
              payments: prev.payments.filter((p) => p.id !== paymentId),
            }));
            setConfirmState(null);
            notify(`Deleted receipt ${label}.`);
          },
        });
      }
    );
  };

  const handleUpdateSettings = (next: Partial<SecuritySettings>) => {
    setLedger((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...next },
    }));
  };

  const handleAddStaff = (payload: Omit<StaffMember, 'id' | 'addedAt'>) => {
    const newStaff: StaffMember = {
      ...payload,
      id: `STF-${Date.now()}`,
      addedAt: new Date().toISOString(),
    };
    setLedger((prev) => ({ ...prev, staff: [...prev.staff, newStaff] }));
  };

  const handleToggleStaffActive = (staffId: string) => {
    setLedger((prev) => ({
      ...prev,
      staff: prev.staff.map((m) => (m.id === staffId ? { ...m, active: !m.active } : m)),
    }));
  };

  const handleDeleteStaff = (staffId: string, name: string) => {
    runWithOwnerAuth(`Owner PIN required to remove staff member ${name}.`, () => {
      setConfirmState({
        title: `Remove ${name}?`,
        message: `${name} will no longer be able to unlock the ledger using their PIN.`,
        confirmLabel: 'Remove Staff',
        onConfirm: () => {
          setLedger((prev) => ({
            ...prev,
            staff: prev.staff.filter((m) => m.id !== staffId),
          }));
          setConfirmState(null);
          notify(`Removed staff member ${name}.`);
        },
      });
    });
  };

  const handleResetDemoData = () => {
    runWithOwnerAuth('Owner PIN required to reset ledger to sample data.', () => {
      setConfirmState({
        title: 'Reset to Sample Data?',
        message: 'This replaces all current local customers, purchases, and payments with the initial SHIVAM AUTOMOBILES sample records.',
        confirmLabel: 'Reset Data',
        onConfirm: () => {
          const fresh = createInitialSeedData();
          setLedger(fresh);
          setSelectedCustomerId(null);
          setActiveView('dashboard');
          setConfirmState(null);
          notify('Ledger reset to sample data.');
        },
      });
    });
  };

  const pageTitleMap: Record<AppView, string> = {
    dashboard: 'Dashboard',
    customers: 'Customers',
    'customer-detail': selectedSummary?.customer.fullName || 'Customer Profile',
    reports: 'Reports & Exports',
    security: 'Roles & Security',
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-[#0B1B34]">
      <SidebarNav
        activeView={activeView}
        pendingCount={metrics.pendingCustomersCount}
        settings={ledger.settings}
        onNavigate={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0 });
        }}
        onLockApp={() => setIsLocked(true)}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Compact One-Row Top Bar */}
        <header className="no-print sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:h-16 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src={anuragEmblem}
              alt="ANURAG logo"
              referrerPolicy="no-referrer"
              className="h-8 w-8 shrink-0 rounded-lg object-cover lg:hidden"
            />
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold text-[#0B1B34] lg:text-lg">
                {pageTitleMap[activeView]}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <span className="hidden whitespace-nowrap text-xs text-slate-500 sm:inline">
              {ledger.settings.activeUserName}
              <span aria-hidden="true"> · </span>
              <span className="font-medium text-[#0B1B34]">{ledger.settings.activeRole}</span>
            </span>
            <button
              type="button"
              onClick={() => setIsLocked(true)}
              aria-label="Lock app with PIN"
              className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-[#0B1B34] lg:hidden"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingCustomer(null);
                setCustomerModalOpen(true);
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#15803D] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#166534] sm:text-sm"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Add Customer</span>
              <span className="sm:hidden">Add</span>
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:pb-10">
          {activeView === 'dashboard' && (
            <DashboardView
              metrics={metrics}
              summaries={summaries}
              transactions={allTransactions}
              onAddCustomer={() => {
                setEditingCustomer(null);
                setCustomerModalOpen(true);
              }}
              onAddPurchase={(customerId) => {
                setPurchaseDefaultCustomerId(customerId);
                setPurchaseModalOpen(true);
              }}
              onReceivePayment={(customerId) => {
                setPaymentDefaultCustomerId(customerId);
                setPaymentModalOpen(true);
              }}
              onOpenCustomer={handleOpenCustomer}
              onOpenWhatsApp={(summary) => setWhatsAppSummary(summary)}
              onViewAllCustomers={() => setActiveView('customers')}
              onOpenReceipt={(paymentId) => setReceiptPaymentId(paymentId)}
            />
          )}

          {activeView === 'customers' && (
            <CustomersView
              summaries={summaries}
              onAddCustomer={() => {
                setEditingCustomer(null);
                setCustomerModalOpen(true);
              }}
              onOpenCustomer={handleOpenCustomer}
              onOpenWhatsApp={(summary) => setWhatsAppSummary(summary)}
              onReceivePayment={(customerId) => {
                setPaymentDefaultCustomerId(customerId);
                setPaymentModalOpen(true);
              }}
            />
          )}

          {activeView === 'customer-detail' && selectedSummary && (
            <CustomerDetailView
              summary={selectedSummary}
              transactions={selectedCustomerTransactions}
              activeRole={ledger.settings.activeRole}
              onBack={() => setActiveView('customers')}
              onEditCustomer={() => {
                setEditingCustomer(selectedSummary.customer);
                setCustomerModalOpen(true);
              }}
              onDeleteCustomer={() => handleRequestDeleteCustomer(selectedSummary.customer)}
              onAddPurchase={() => {
                setPurchaseDefaultCustomerId(selectedSummary.customer.id);
                setPurchaseModalOpen(true);
              }}
              onReceivePayment={() => {
                setPaymentDefaultCustomerId(selectedSummary.customer.id);
                setPaymentModalOpen(true);
              }}
              onOpenWhatsApp={() => setWhatsAppSummary(selectedSummary)}
              onOpenReceipt={(paymentId) => setReceiptPaymentId(paymentId)}
              onDeletePurchase={handleRequestDeletePurchase}
              onDeletePayment={handleRequestDeletePayment}
            />
          )}

          {activeView === 'customer-detail' && !selectedSummary && (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
              <p className="text-base font-semibold text-[#0B1B34]">Customer not found</p>
              <button
                type="button"
                onClick={() => setActiveView('customers')}
                className="mt-4 rounded-lg bg-[#0B1B34] px-4 py-2 text-sm font-semibold text-white"
              >
                Return to Customers
              </button>
            </div>
          )}

          {activeView === 'reports' && (
            <ReportsView
              metrics={metrics}
              summaries={summaries}
              purchases={ledger.purchases}
              payments={ledger.payments}
              businessName={ledger.settings.businessName}
              onOpenCustomer={handleOpenCustomer}
            />
          )}

          {activeView === 'security' && (
            <SecuritySettingsView
              data={ledger}
              onUpdateSettings={handleUpdateSettings}
              onAddStaff={handleAddStaff}
              onToggleStaffActive={handleToggleStaffActive}
              onDeleteStaff={handleDeleteStaff}
              onRestoreBackup={(restored) => setLedger(restored)}
              onResetDemoData={handleResetDemoData}
              onRequestOwnerAuth={runWithOwnerAuth}
              onLockApp={() => setIsLocked(true)}
              onNotify={notify}
            />
          )}
        </main>

        <footer className="no-print border-t border-slate-200 bg-white px-4 py-4 pb-20 text-center text-xs text-slate-500 sm:px-6 lg:px-8 lg:pb-4">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-1 sm:flex-row">
            <p>
              {ledger.settings.businessName}
              <span aria-hidden="true"> · </span>
              Owner: {ledger.settings.ownerName}
            </p>
            <p className="font-medium text-[#0B1B34]">
              Created by Vimal Patel
            </p>
          </div>
        </footer>
      </div>

      {/* Modals */}
      <CustomerModal
        open={customerModalOpen}
        editingCustomer={editingCustomer}
        generatedCustomerId={generateNextCustomerId(ledger.customers)}
        onClose={() => {
          setCustomerModalOpen(false);
          setEditingCustomer(null);
        }}
        onSave={handleSaveCustomer}
      />

      <PurchaseModal
        open={purchaseModalOpen}
        customers={ledger.customers}
        defaultCustomerId={purchaseDefaultCustomerId}
        onClose={() => {
          setPurchaseModalOpen(false);
          setPurchaseDefaultCustomerId(undefined);
        }}
        onSave={handleSavePurchase}
      />

      <PaymentModal
        open={paymentModalOpen}
        summaries={summaries}
        defaultCustomerId={paymentDefaultCustomerId}
        onClose={() => {
          setPaymentModalOpen(false);
          setPaymentDefaultCustomerId(undefined);
        }}
        onSave={handleSavePayment}
      />

      <ReceiptModal
        open={Boolean(receiptPayment && receiptCustomer)}
        payment={receiptPayment}
        customer={receiptCustomer}
        remainingAfter={receiptRemainingAfter}
        settings={ledger.settings}
        onClose={() => setReceiptPaymentId(null)}
      />

      <WhatsAppModal
        open={Boolean(whatsAppSummary)}
        summary={whatsAppSummary}
        businessName={ledger.settings.businessName}
        onClose={() => setWhatsAppSummary(null)}
      />

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        confirmLabel={confirmState?.confirmLabel}
        onConfirm={() => confirmState?.onConfirm()}
        onCancel={() => setConfirmState(null)}
      />

      <PinAuthModal
        open={Boolean(ownerAuthRequest)}
        mode="owner-auth"
        reason={ownerAuthRequest?.reason}
        settings={ledger.settings}
        staff={ledger.staff}
        onOwnerAuthorized={() => {
          const action = ownerAuthRequest?.onAuthorized;
          setOwnerAuthRequest(null);
          action?.();
        }}
        onCancel={() => setOwnerAuthRequest(null)}
      />

      <PinAuthModal
        open={isLocked}
        mode="lock-screen"
        settings={ledger.settings}
        staff={ledger.staff}
        onUnlock={(role, userName, staffId) => {
          handleUpdateSettings({
            activeRole: role,
            activeUserName: userName,
            activeStaffId: staffId,
          });
          setIsLocked(false);
          notify(`Unlocked as ${userName} (${role}).`);
        }}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`no-print fixed right-4 bottom-20 z-50 rounded-lg px-4 py-3 text-sm font-semibold text-white shadow-lg lg:bottom-6 ${
            toast.tone === 'error' ? 'bg-red-700' : 'bg-[#0B1B34]'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
