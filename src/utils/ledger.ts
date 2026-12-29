import type {
  Customer,
  CustomerSummary,
  DashboardMetrics,
  Payment,
  Purchase,
  SalesSeriesPoint,
  TransactionItem,
} from '../types';

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: safe % 1 === 0 ? 0 : 2,
    minimumFractionDigits: safe % 1 === 0 ? 0 : 2,
  }).format(safe);
}

export function formatINRPlain(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: safe % 1 === 0 ? 0 : 2,
    minimumFractionDigits: safe % 1 === 0 ? 0 : 2,
  }).format(safe);
}

export function getTodayISO(referenceDate: Date = new Date()): string {
  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, '0');
  const day = String(referenceDate.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDateDisplay(isoDate: string | null | undefined): string {
  if (!isoDate) return '—';
  const parts = isoDate.slice(0, 10).split('-');
  if (parts.length !== 3) return isoDate;
  const [y, m, d] = parts.map(Number);
  const dt = new Date(y, m - 1, d);
  if (Number.isNaN(dt.getTime())) return isoDate;
  return dt.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function generateNextCustomerId(existing: Pick<Customer, 'id'>[]): string {
  let maxNum = 1000;
  for (const c of existing) {
    const match = c.id.match(/(\d+)$/);
    if (match) {
      const n = Number.parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return `SA-${maxNum + 1}`;
}

export function generateNextReceiptNumber(
  existing: Pick<Payment, 'receiptNumber'>[],
  dateIso: string = getTodayISO()
): string {
  const year = dateIso.slice(0, 4) || String(new Date().getFullYear());
  let maxNum = 0;
  for (const p of existing) {
    const match = p.receiptNumber.match(/(\d+)$/);
    if (match) {
      const n = Number.parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return `RCP-${year}-${String(maxNum + 1).padStart(3, '0')}`;
}

export function calculateRemainingAmount(totalPrice: number, amountPaid: number): number {
  const safeTotal = Number.isFinite(totalPrice) ? Math.max(0, totalPrice) : 0;
  const safePaid = Number.isFinite(amountPaid) ? Math.max(0, amountPaid) : 0;
  return Math.round((safeTotal - safePaid) * 100) / 100;
}

export interface MobileValidationResult {
  valid: boolean;
  digits: string; // normalized 10-digit Indian mobile number
  whatsappNumber: string; // 91XXXXXXXXXX
  error?: string;
}

export function validateIndianMobile(raw: string): MobileValidationResult {
  const stripped = raw.replace(/\D/g, '');
  let digits = stripped;
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }

  if (digits.length !== 10) {
    return {
      valid: false,
      digits,
      whatsappNumber: '',
      error: 'Please enter a valid 10-digit mobile number.',
    };
  }

  if (!/^[6-9]\d{9}$/.test(digits)) {
    return {
      valid: false,
      digits,
      whatsappNumber: '',
      error: 'Indian mobile number must start with 6, 7, 8, or 9.',
    };
  }

  return {
    valid: true,
    digits,
    whatsappNumber: `91${digits}`,
  };
}

export function buildCustomerSummaries(
  customers: Customer[],
  purchases: Purchase[],
  payments: Payment[],
  todayIso: string = getTodayISO()
): CustomerSummary[] {
  const purchaseMap = new Map<string, Purchase[]>();
  const paymentMap = new Map<string, Payment[]>();

  for (const p of purchases) {
    const arr = purchaseMap.get(p.customerId);
    if (arr) arr.push(p);
    else purchaseMap.set(p.customerId, [p]);
  }

  for (const pay of payments) {
    const arr = paymentMap.get(pay.customerId);
    if (arr) arr.push(pay);
    else paymentMap.set(pay.customerId, [pay]);
  }

  return customers.map((customer) => {
    const cPurchases = (purchaseMap.get(customer.id) ?? []).slice().sort((a, b) =>
      b.purchaseDate.localeCompare(a.purchaseDate) || b.createdAt.localeCompare(a.createdAt)
    );
    const cPayments = (paymentMap.get(customer.id) ?? []).slice().sort((a, b) =>
      b.paymentDate.localeCompare(a.paymentDate) || b.createdAt.localeCompare(a.createdAt)
    );

    const totalPurchased =
      Math.round(cPurchases.reduce((sum, p) => sum + p.totalPrice, 0) * 100) / 100;
    const totalPaid =
      Math.round(cPayments.reduce((sum, p) => sum + p.amount, 0) * 100) / 100;
    const remainingBalance = Math.max(
      0,
      Math.round((totalPurchased - totalPaid) * 100) / 100
    );

    const latestPurchase = cPurchases[0] ?? null;
    const upcomingDueDates = cPurchases
      .map((p) => p.dueDate)
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));

    let latestDueDate: string | null = null;
    if (remainingBalance > 0 && upcomingDueDates.length > 0) {
      // Pick the earliest due date that is overdue, or the earliest upcoming due date
      latestDueDate = upcomingDueDates[0];
    } else if (latestPurchase?.dueDate) {
      latestDueDate = latestPurchase.dueDate;
    }

    const lastPurchaseDate = cPurchases[0]?.purchaseDate ?? '';
    const lastPaymentDate = cPayments[0]?.paymentDate ?? '';
    const lastActivityDate =
      [lastPurchaseDate, lastPaymentDate, customer.createdAt.slice(0, 10)]
        .filter(Boolean)
        .sort((a, b) => b.localeCompare(a))[0] ?? todayIso;

    let status: 'Clear' | 'Pending' | 'Overdue' = 'Clear';
    if (remainingBalance > 0) {
      if (latestDueDate && latestDueDate < todayIso) {
        status = 'Overdue';
      } else {
        status = 'Pending';
      }
    }

    return {
      customer,
      totalPurchased,
      totalPaid,
      remainingBalance,
      purchaseCount: cPurchases.length,
      paymentCount: cPayments.length,
      latestDueDate,
      latestPurchase,
      lastActivityDate,
      status,
    };
  });
}

export function calculateDashboardMetrics(
  summaries: CustomerSummary[],
  payments: Payment[],
  todayIso: string = getTodayISO()
): DashboardMetrics {
  const totalCustomers = summaries.length;
  const totalUdhaar =
    Math.round(summaries.reduce((sum, s) => sum + s.totalPurchased, 0) * 100) / 100;
  const totalReceived =
    Math.round(summaries.reduce((sum, s) => sum + s.totalPaid, 0) * 100) / 100;
  const totalRemaining =
    Math.round(summaries.reduce((sum, s) => sum + s.remainingBalance, 0) * 100) / 100;

  const todaysList = payments.filter((p) => p.paymentDate === todayIso);
  const todaysPayments =
    Math.round(todaysList.reduce((sum, p) => sum + p.amount, 0) * 100) / 100;

  const pendingCustomersCount = summaries.filter((s) => s.remainingBalance > 0).length;
  const overdueCustomersCount = summaries.filter((s) => s.status === 'Overdue').length;

  return {
    totalCustomers,
    totalUdhaar,
    totalReceived,
    totalRemaining,
    todaysPayments,
    todaysPaymentsCount: todaysList.length,
    pendingCustomersCount,
    overdueCustomersCount,
  };
}

export function filterCustomerSummaries(
  summaries: CustomerSummary[],
  query: string,
  statusFilter: 'all' | 'pending' | 'overdue' | 'clear' = 'all'
): CustomerSummary[] {
  const normalized = query.trim().toLowerCase();
  return summaries.filter((summary) => {
    if (statusFilter === 'pending' && summary.remainingBalance <= 0) return false;
    if (statusFilter === 'overdue' && summary.status !== 'Overdue') return false;
    if (statusFilter === 'clear' && summary.remainingBalance > 0) return false;

    if (!normalized) return true;
    const { fullName, mobile, id, vehicleNumber, city, address } = summary.customer;
    return (
      fullName.toLowerCase().includes(normalized) ||
      mobile.toLowerCase().includes(normalized) ||
      id.toLowerCase().includes(normalized) ||
      vehicleNumber.toLowerCase().includes(normalized) ||
      city.toLowerCase().includes(normalized) ||
      address.toLowerCase().includes(normalized)
    );
  });
}

export function buildHindiWhatsAppMessage(params: {
  customerName: string;
  productName: string;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  customerAddress: string;
  dueDate: string | null;
  businessName?: string;
}): string {
  const business = params.businessName || 'SHIVAM AUTOMOBILES';
  const productLine = params.productName.trim() || 'Automobile Parts & Service';
  const addressLine = params.customerAddress.trim() || '—';
  const dueLine = params.dueDate ? formatDateDisplay(params.dueDate) : 'शीघ्र';

  return `नमस्ते ${params.customerName} जी,

आपने ${business} से निम्न सामान खरीदा था:

सामान: ${productLine}
कुल कीमत: ₹${formatINRPlain(params.totalAmount)}
जमा राशि: ₹${formatINRPlain(params.paidAmount)}
बाकी राशि: ₹${formatINRPlain(params.remainingAmount)}

पता: ${addressLine}

कृपया अपना बाकी भुगतान ${dueLine} तक जमा करने की कृपा करें।

धन्यवाद!
${business}`;
}

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function buildTransactionFeed(
  customers: Customer[],
  purchases: Purchase[],
  payments: Payment[],
  customerId?: string
): TransactionItem[] {
  const customerNameById = new Map<string, string>();
  for (const c of customers) customerNameById.set(c.id, c.fullName);

  const items: TransactionItem[] = [];

  for (const p of purchases) {
    if (customerId && p.customerId !== customerId) continue;
    items.push({
      kind: 'purchase',
      id: p.id,
      date: p.purchaseDate,
      createdAt: p.createdAt,
      customerId: p.customerId,
      customerName: customerNameById.get(p.customerId) ?? 'Unknown',
      title: p.productName,
      subtitle: `Qty ${p.quantity}${p.description ? ` · ${p.description}` : ''}`,
      amount: p.totalPrice,
      paidAtTime: p.amountPaidAtPurchase,
      dueDate: p.dueDate,
      recordedBy: p.recordedBy,
      raw: p,
    });
  }

  for (const pay of payments) {
    if (customerId && pay.customerId !== customerId) continue;
    items.push({
      kind: 'payment',
      id: pay.id,
      date: pay.paymentDate,
      createdAt: pay.createdAt,
      customerId: pay.customerId,
      customerName: customerNameById.get(pay.customerId) ?? 'Unknown',
      title: pay.isInitialDeposit ? 'Advance Paid on Purchase' : 'Payment Received',
      subtitle: `${pay.method} · ${pay.receiptNumber}${pay.notes ? ` · ${pay.notes}` : ''}`,
      amount: pay.amount,
      method: pay.method,
      receiptNumber: pay.receiptNumber,
      recordedBy: pay.recordedBy,
      raw: pay,
    });
  }

  return items.sort(
    (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
  );
}

export function buildDailySeries(
  purchases: Purchase[],
  payments: Payment[],
  days: number = 7,
  todayIso: string = getTodayISO()
): SalesSeriesPoint[] {
  const [y, m, d] = todayIso.split('-').map(Number);
  const baseDate = new Date(y, m - 1, d);
  const result: SalesSeriesPoint[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const dt = new Date(baseDate);
    dt.setDate(baseDate.getDate() - i);
    const key = getTodayISO(dt);
    const label = dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    const sales = purchases
      .filter((p) => p.purchaseDate === key)
      .reduce((sum, p) => sum + p.totalPrice, 0);
    const collections = payments
      .filter((p) => p.paymentDate === key)
      .reduce((sum, p) => sum + p.amount, 0);
    result.push({
      key,
      label,
      sales: Math.round(sales * 100) / 100,
      collections: Math.round(collections * 100) / 100,
    });
  }

  return result;
}

export function buildMonthlySeries(
  purchases: Purchase[],
  payments: Payment[],
  months: number = 6,
  todayIso: string = getTodayISO()
): SalesSeriesPoint[] {
  const [y, m] = todayIso.split('-').map(Number);
  const result: SalesSeriesPoint[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const dt = new Date(y, m - 1 - i, 1);
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
    const label = dt.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
    const sales = purchases
      .filter((p) => p.purchaseDate.startsWith(key))
      .reduce((sum, p) => sum + p.totalPrice, 0);
    const collections = payments
      .filter((p) => p.paymentDate.startsWith(key))
      .reduce((sum, p) => sum + p.amount, 0);
    result.push({
      key,
      label,
      sales: Math.round(sales * 100) / 100,
      collections: Math.round(collections * 100) / 100,
    });
  }

  return result;
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCsvReport(headers: string[], rows: (string | number | null | undefined)[][]): string {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => r.map(escapeCsvCell).join(',')),
  ];
  // UTF-8 BOM ensures Excel opens Hindi & INR characters correctly
  return `\uFEFF${lines.join('\r\n')}`;
}
