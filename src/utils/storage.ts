import type { LedgerData } from '../types';
import { getTodayISO } from './ledger';

const STORAGE_KEY = 'anurag_shivam_automobiles_ledger_v1';

function shiftDaysISO(offsetDays: number, ref: Date = new Date()): string {
  const d = new Date(ref);
  d.setDate(d.getDate() + offsetDays);
  return getTodayISO(d);
}

export function createInitialSeedData(): LedgerData {
  const today = shiftDaysISO(0);
  const dMinus1 = shiftDaysISO(-1);
  const dMinus2 = shiftDaysISO(-2);
  const dMinus3 = shiftDaysISO(-3);
  const dMinus5 = shiftDaysISO(-5);
  const dMinus9 = shiftDaysISO(-9);
  const dMinus14 = shiftDaysISO(-14);
  const dMinus22 = shiftDaysISO(-22);
  const dMinus35 = shiftDaysISO(-35);
  const dMinus65 = shiftDaysISO(-65);

  const duePast4 = shiftDaysISO(-4);
  const duePast2 = shiftDaysISO(-2);
  const duePlus5 = shiftDaysISO(5);
  const duePlus10 = shiftDaysISO(10);
  const duePlus14 = shiftDaysISO(14);

  return {
    version: 1,
    customers: [
      {
        id: 'SA-1001',
        fullName: 'Ramesh Kumar Patel',
        mobile: '9839452108',
        address: 'Near Hanuman Mandir, Rampur',
        city: 'Varanasi',
        vehicleNumber: 'UP65 CT 4421',
        notes: 'Regular tractor parts & engine oil buyer.',
        createdAt: `${dMinus65}T09:15:00.000Z`,
        updatedAt: `${dMinus2}T14:20:00.000Z`,
      },
      {
        id: 'SA-1002',
        fullName: 'Suresh Singh Yadav',
        mobile: '9415283340',
        address: 'Station Road, Ward 4',
        city: 'Chandauli',
        vehicleNumber: 'UP67 H 8910',
        notes: 'Commercial pickup fleet owner (2 Bolero pickups).',
        createdAt: `${dMinus35}T11:00:00.000Z`,
        updatedAt: `${today}T08:40:00.000Z`,
      },
      {
        id: 'SA-1003',
        fullName: 'Mahendra Verma',
        mobile: '9794112205',
        address: 'NH-19 Bypass, Village Babatpur',
        city: 'Varanasi',
        vehicleNumber: 'UP65 BR 2093',
        notes: 'Prefers WhatsApp invoice reminders in Hindi.',
        createdAt: `${dMinus22}T10:30:00.000Z`,
        updatedAt: `${dMinus5}T16:10:00.000Z`,
      },
      {
        id: 'SA-1004',
        fullName: 'Dinesh Chandra Gupta',
        mobile: '9935760123',
        address: 'Main Market, Gola Ghat',
        city: 'Mirzapur',
        vehicleNumber: 'UP63 AT 7712',
        notes: 'Two-wheeler & spare parts wholesale customer.',
        createdAt: `${dMinus14}T13:15:00.000Z`,
        updatedAt: `${today}T10:05:00.000Z`,
      },
      {
        id: 'SA-1005',
        fullName: 'Vijay Prakash Mishra',
        mobile: '9621849901',
        address: 'Shivpur Colony, Near Water Tank',
        city: 'Varanasi',
        vehicleNumber: 'UP65 DZ 5508',
        notes: 'Settles account monthly after harvest season.',
        createdAt: `${dMinus9}T15:00:00.000Z`,
        updatedAt: `${dMinus1}T17:45:00.000Z`,
      },
      {
        id: 'SA-1006',
        fullName: 'Santosh Kumar Maurya',
        mobile: '9450678812',
        address: 'Pindra Bazar, Block Road',
        city: 'Varanasi',
        vehicleNumber: '',
        notes: 'Purchases lubricants and battery accessories.',
        createdAt: `${dMinus5}T09:40:00.000Z`,
        updatedAt: `${dMinus3}T12:00:00.000Z`,
      },
    ],
    purchases: [
      {
        id: 'PUR-101',
        customerId: 'SA-1001',
        productName: 'Castrol CRB Turbomax 15W-40 (15L)',
        description: 'Heavy-duty diesel engine oil bucket + oil filter',
        quantity: 2,
        totalPrice: 9200,
        amountPaidAtPurchase: 4000,
        remainingAtPurchase: 5200,
        purchaseDate: dMinus22,
        dueDate: duePast4,
        recordedBy: 'Anurag Pandey (Owner)',
        createdAt: `${dMinus22}T10:00:00.000Z`,
      },
      {
        id: 'PUR-102',
        customerId: 'SA-1001',
        productName: 'Clutch Plate Assembly & Bearing Kit',
        description: 'Mahindra tractor original spare set',
        quantity: 1,
        totalPrice: 6400,
        amountPaidAtPurchase: 2000,
        remainingAtPurchase: 4400,
        purchaseDate: dMinus5,
        dueDate: duePlus10,
        recordedBy: 'Anurag Pandey (Owner)',
        createdAt: `${dMinus5}T12:15:00.000Z`,
      },
      {
        id: 'PUR-103',
        customerId: 'SA-1002',
        productName: 'MRF Steel Muscle Rear Tyres (Pair)',
        description: '7.50-16 commercial pickup tyres with tubes',
        quantity: 2,
        totalPrice: 16800,
        amountPaidAtPurchase: 8000,
        remainingAtPurchase: 8800,
        purchaseDate: dMinus14,
        dueDate: duePlus5,
        recordedBy: 'Anurag Pandey (Owner)',
        createdAt: `${dMinus14}T11:30:00.000Z`,
      },
      {
        id: 'PUR-104',
        customerId: 'SA-1003',
        productName: 'Exide Xpress Heavy Duty Battery',
        description: '12V 80Ah commercial battery with 18-month warranty',
        quantity: 1,
        totalPrice: 7850,
        amountPaidAtPurchase: 3000,
        remainingAtPurchase: 4850,
        purchaseDate: dMinus9,
        dueDate: duePast2,
        recordedBy: 'Rajesh Verma (Staff)',
        createdAt: `${dMinus9}T14:40:00.000Z`,
      },
      {
        id: 'PUR-105',
        customerId: 'SA-1004',
        productName: 'Bosch Brake Pads & Disc Rotor Set',
        description: 'Front axle replacement kit + DOT-4 fluid',
        quantity: 3,
        totalPrice: 5400,
        amountPaidAtPurchase: 3400,
        remainingAtPurchase: 2000,
        purchaseDate: dMinus3,
        dueDate: duePlus14,
        recordedBy: 'Rajesh Verma (Staff)',
        createdAt: `${dMinus3}T09:20:00.000Z`,
      },
      {
        id: 'PUR-106',
        customerId: 'SA-1005',
        productName: 'Servo Gear Oil HP-90 & Grease Drum',
        description: '5L transmission oil + 2kg chassis grease',
        quantity: 1,
        totalPrice: 3600,
        amountPaidAtPurchase: 1200,
        remainingAtPurchase: 2400,
        purchaseDate: dMinus1,
        dueDate: duePlus10,
        recordedBy: 'Anurag Pandey (Owner)',
        createdAt: `${dMinus1}T16:00:00.000Z`,
      },
      {
        id: 'PUR-107',
        customerId: 'SA-1006',
        productName: 'LED Headlight Bulbs & Wiring Harness',
        description: 'High-beam projector pair + relay kit',
        quantity: 2,
        totalPrice: 2800,
        amountPaidAtPurchase: 2800,
        remainingAtPurchase: 0,
        purchaseDate: dMinus3,
        dueDate: dMinus3,
        recordedBy: 'Rajesh Verma (Staff)',
        createdAt: `${dMinus3}T12:00:00.000Z`,
      },
      {
        id: 'PUR-108',
        customerId: 'SA-1002',
        productName: 'Alternator Belt & Radiator Coolant (5L)',
        description: 'Preventive service pack for UP67 H 8910',
        quantity: 1,
        totalPrice: 2250,
        amountPaidAtPurchase: 1000,
        remainingAtPurchase: 1250,
        purchaseDate: dMinus35,
        dueDate: dMinus22,
        recordedBy: 'Anurag Pandey (Owner)',
        createdAt: `${dMinus35}T10:30:00.000Z`,
      },
    ],
    payments: [
      {
        id: 'PAY-101',
        receiptNumber: 'RCP-2026-001',
        customerId: 'SA-1002',
        amount: 1000,
        paymentDate: dMinus35,
        method: 'Cash',
        notes: 'Advance on alternator belt & coolant',
        recordedBy: 'Anurag Pandey (Owner)',
        createdAt: `${dMinus35}T10:31:00.000Z`,
        isInitialDeposit: true,
        linkedPurchaseId: 'PUR-108',
      },
      {
        id: 'PAY-102',
        receiptNumber: 'RCP-2026-002',
        customerId: 'SA-1002',
        amount: 1250,
        paymentDate: dMinus22,
        method: 'UPI',
        notes: 'Final balance cleared for service pack',
        recordedBy: 'Anurag Pandey (Owner)',
        createdAt: `${dMinus22}T09:10:00.000Z`,
      },
      {
        id: 'PAY-103',
        receiptNumber: 'RCP-2026-003',
        customerId: 'SA-1001',
        amount: 4000,
        paymentDate: dMinus22,
        method: 'Cash',
        notes: 'Advance paid for Castrol oil buckets',
        recordedBy: 'Anurag Pandey (Owner)',
        createdAt: `${dMinus22}T10:01:00.000Z`,
        isInitialDeposit: true,
        linkedPurchaseId: 'PUR-101',
      },
      {
        id: 'PAY-104',
        receiptNumber: 'RCP-2026-004',
        customerId: 'SA-1002',
        amount: 8000,
        paymentDate: dMinus14,
        method: 'Bank Transfer',
        notes: 'Part payment for MRF rear tyres',
        recordedBy: 'Anurag Pandey (Owner)',
        createdAt: `${dMinus14}T11:32:00.000Z`,
        isInitialDeposit: true,
        linkedPurchaseId: 'PUR-103',
      },
      {
        id: 'PAY-105',
        receiptNumber: 'RCP-2026-005',
        customerId: 'SA-1003',
        amount: 3000,
        paymentDate: dMinus9,
        method: 'Cash',
        notes: 'Battery purchase advance',
        recordedBy: 'Rajesh Verma (Staff)',
        createdAt: `${dMinus9}T14:42:00.000Z`,
        isInitialDeposit: true,
        linkedPurchaseId: 'PUR-104',
      },
      {
        id: 'PAY-106',
        receiptNumber: 'RCP-2026-006',
        customerId: 'SA-1001',
        amount: 2000,
        paymentDate: dMinus5,
        method: 'UPI',
        notes: 'Clutch kit advance',
        recordedBy: 'Anurag Pandey (Owner)',
        createdAt: `${dMinus5}T12:16:00.000Z`,
        isInitialDeposit: true,
        linkedPurchaseId: 'PUR-102',
      },
      {
        id: 'PAY-107',
        receiptNumber: 'RCP-2026-007',
        customerId: 'SA-1004',
        amount: 3400,
        paymentDate: dMinus3,
        method: 'UPI',
        notes: 'Advance on brake pads order',
        recordedBy: 'Rajesh Verma (Staff)',
        createdAt: `${dMinus3}T09:22:00.000Z`,
        isInitialDeposit: true,
        linkedPurchaseId: 'PUR-105',
      },
      {
        id: 'PAY-108',
        receiptNumber: 'RCP-2026-008',
        customerId: 'SA-1006',
        amount: 2800,
        paymentDate: dMinus3,
        method: 'Cash',
        notes: 'Full payment received at counter',
        recordedBy: 'Rajesh Verma (Staff)',
        createdAt: `${dMinus3}T12:01:00.000Z`,
        isInitialDeposit: true,
        linkedPurchaseId: 'PUR-107',
      },
      {
        id: 'PAY-109',
        receiptNumber: 'RCP-2026-009',
        customerId: 'SA-1005',
        amount: 1200,
        paymentDate: dMinus1,
        method: 'Cash',
        notes: 'Advance for gear oil & grease',
        recordedBy: 'Anurag Pandey (Owner)',
        createdAt: `${dMinus1}T16:02:00.000Z`,
        isInitialDeposit: true,
        linkedPurchaseId: 'PUR-106',
      },
      {
        id: 'PAY-110',
        receiptNumber: 'RCP-2026-010',
        customerId: 'SA-1002',
        amount: 3500,
        paymentDate: today,
        method: 'UPI',
        notes: 'PhonePe instalment towards MRF tyres',
        recordedBy: 'Anurag Pandey (Owner)',
        createdAt: `${today}T08:40:00.000Z`,
      },
      {
        id: 'PAY-111',
        receiptNumber: 'RCP-2026-011',
        customerId: 'SA-1004',
        amount: 1200,
        paymentDate: today,
        method: 'Cash',
        notes: 'Counter collection by morning shift',
        recordedBy: 'Rajesh Verma (Staff)',
        createdAt: `${today}T10:05:00.000Z`,
      },
    ],
    staff: [
      {
        id: 'STF-01',
        name: 'Rajesh Verma',
        mobile: '9839011223',
        pin: '2233',
        active: true,
        addedAt: `${dMinus35}T09:00:00.000Z`,
      },
      {
        id: 'STF-02',
        name: 'Amit Kumar',
        mobile: '9415800441',
        pin: '4455',
        active: true,
        addedAt: `${dMinus14}T09:00:00.000Z`,
      },
    ],
    settings: {
      businessName: 'SHIVAM AUTOMOBILES',
      appName: 'ANURAG',
      ownerName: 'Anurag Pandey',
      ownerMobile: '9839001122',
      shopAddress: 'NH-19 Main Road, Opposite Krishi Mandi, Varanasi, UP',
      ownerPin: '1234',
      requirePinOnLaunch: false,
      activeRole: 'OWNER',
      activeUserName: 'Anurag Pandey',
      activeStaffId: null,
    },
  };
}

export function loadLedgerData(): LedgerData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createInitialSeedData();
      saveLedgerData(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as unknown;
    if (isValidLedgerBackup(parsed)) {
      const needsOwnerRename =
        parsed.settings.ownerName === 'Anurag Patel' ||
        parsed.settings.activeUserName === 'Anurag Patel' ||
        parsed.purchases.some((p) => p.recordedBy.includes('Anurag Patel')) ||
        parsed.payments.some((p) => p.recordedBy.includes('Anurag Patel'));
      if (needsOwnerRename) {
        const migrated: LedgerData = {
          ...parsed,
          settings: {
            ...parsed.settings,
            ownerName:
              parsed.settings.ownerName === 'Anurag Patel'
                ? 'Anurag Pandey'
                : parsed.settings.ownerName,
            activeUserName:
              parsed.settings.activeUserName === 'Anurag Patel'
                ? 'Anurag Pandey'
                : parsed.settings.activeUserName,
          },
          purchases: parsed.purchases.map((p) => ({
            ...p,
            recordedBy: p.recordedBy.replace('Anurag Patel', 'Anurag Pandey'),
          })),
          payments: parsed.payments.map((p) => ({
            ...p,
            recordedBy: p.recordedBy.replace('Anurag Patel', 'Anurag Pandey'),
          })),
        };
        saveLedgerData(migrated);
        return migrated;
      }
      return parsed;
    }
  } catch {
    // Fallback to initial seed data if localStorage is unavailable or corrupted
  }
  const seed = createInitialSeedData();
  saveLedgerData(seed);
  return seed;
}

export function saveLedgerData(data: LedgerData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors silently inside restricted sandboxes
  }
}

export function isValidLedgerBackup(value: unknown): value is LedgerData {
  if (!value || typeof value !== 'object') return false;
  const obj = value as Record<string, unknown>;
  return (
    Array.isArray(obj.customers) &&
    Array.isArray(obj.purchases) &&
    Array.isArray(obj.payments) &&
    Array.isArray(obj.staff) &&
    typeof obj.settings === 'object' &&
    obj.settings !== null &&
    typeof (obj.settings as Record<string, unknown>).businessName === 'string' &&
    typeof (obj.settings as Record<string, unknown>).ownerPin === 'string'
  );
}

export function exportJsonBackupFile(data: LedgerData): void {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ANURAG-Shivam-Automobiles-Backup-${getTodayISO()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
