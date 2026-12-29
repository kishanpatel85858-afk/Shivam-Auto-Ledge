export type UserRole = 'OWNER' | 'STAFF';

export type PaymentMethod = 'Cash' | 'UPI' | 'Bank Transfer' | 'Card' | 'Cheque';

export type AppView =
  | 'dashboard'
  | 'customers'
  | 'customer-detail'
  | 'reports'
  | 'security';

export interface Customer {
  id: string; // e.g. SA-1001
  fullName: string;
  mobile: string; // 10-digit Indian mobile number
  address: string;
  city: string;
  vehicleNumber: string;
  notes: string;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface Purchase {
  id: string;
  customerId: string;
  productName: string;
  description: string;
  quantity: number;
  totalPrice: number;
  amountPaidAtPurchase: number;
  remainingAtPurchase: number; // totalPrice - amountPaidAtPurchase
  purchaseDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  recordedBy: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  receiptNumber: string; // e.g. RCP-2026-001
  customerId: string;
  amount: number;
  paymentDate: string; // YYYY-MM-DD
  method: PaymentMethod;
  notes: string;
  recordedBy: string;
  createdAt: string;
  isInitialDeposit?: boolean;
  linkedPurchaseId?: string;
}

export interface StaffMember {
  id: string;
  name: string;
  mobile: string;
  pin: string; // 4-digit PIN
  active: boolean;
  addedAt: string;
}

export interface SecuritySettings {
  businessName: string;
  appName: string;
  ownerName: string;
  ownerMobile: string;
  shopAddress: string;
  ownerPin: string; // 4-digit PIN
  requirePinOnLaunch: boolean;
  activeRole: UserRole;
  activeUserName: string;
  activeStaffId: string | null;
}

export interface LedgerData {
  version: number;
  customers: Customer[];
  purchases: Purchase[];
  payments: Payment[];
  staff: StaffMember[];
  settings: SecuritySettings;
}

export interface CustomerSummary {
  customer: Customer;
  totalPurchased: number;
  totalPaid: number;
  remainingBalance: number;
  purchaseCount: number;
  paymentCount: number;
  latestDueDate: string | null;
  latestPurchase: Purchase | null;
  lastActivityDate: string;
  status: 'Clear' | 'Pending' | 'Overdue';
}

export interface DashboardMetrics {
  totalCustomers: number;
  totalUdhaar: number;
  totalReceived: number;
  totalRemaining: number;
  todaysPayments: number;
  todaysPaymentsCount: number;
  pendingCustomersCount: number;
  overdueCustomersCount: number;
}

export interface SalesSeriesPoint {
  label: string; // e.g. '21 Dec' or 'Dec 2026'
  key: string;   // YYYY-MM-DD or YYYY-MM
  sales: number;
  collections: number;
}

export type TransactionItem =
  | {
      kind: 'purchase';
      id: string;
      date: string;
      createdAt: string;
      customerId: string;
      customerName: string;
      title: string;
      subtitle: string;
      amount: number;
      paidAtTime: number;
      dueDate: string;
      recordedBy: string;
      raw: Purchase;
    }
  | {
      kind: 'payment';
      id: string;
      date: string;
      createdAt: string;
      customerId: string;
      customerName: string;
      title: string;
      subtitle: string;
      amount: number;
      method: PaymentMethod;
      receiptNumber: string;
      recordedBy: string;
      raw: Payment;
    };
