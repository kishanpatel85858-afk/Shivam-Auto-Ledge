import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCustomerSummaries,
  buildHindiWhatsAppMessage,
  buildWhatsAppUrl,
  buildCsvReport,
  calculateDashboardMetrics,
  calculateRemainingAmount,
  filterCustomerSummaries,
  generateNextCustomerId,
  generateNextReceiptNumber,
  validateIndianMobile,
} from './ledger';
import type { Customer, Payment, Purchase } from '../types';

test('generateNextCustomerId increments highest SA number', () => {
  assert.equal(generateNextCustomerId([]), 'SA-1001');
  assert.equal(
    generateNextCustomerId([{ id: 'SA-1001' }, { id: 'SA-1015' }, { id: 'SA-1009' }]),
    'SA-1016'
  );
});

test('generateNextReceiptNumber formats sequential receipt number', () => {
  assert.equal(generateNextReceiptNumber([], '2026-12-27'), 'RCP-2026-001');
  assert.equal(
    generateNextReceiptNumber(
      [{ receiptNumber: 'RCP-2026-009' }, { receiptNumber: 'RCP-2026-003' }],
      '2026-12-27'
    ),
    'RCP-2026-010'
  );
});

test('calculateRemainingAmount handles valid inputs and clamps negatives cleanly', () => {
  assert.equal(calculateRemainingAmount(4500, 1500), 3000);
  assert.equal(calculateRemainingAmount(1200.5, 200.25), 1000.25);
  assert.equal(calculateRemainingAmount(1000, 1000), 0);
  assert.equal(calculateRemainingAmount(500, 700), -200);
});

test('validateIndianMobile validates 10-digit numbers and country prefixes', () => {
  const ok1 = validateIndianMobile('9876543210');
  assert.equal(ok1.valid, true);
  assert.equal(ok1.whatsappNumber, '919876543210');

  const ok2 = validateIndianMobile('+91 98765-43210');
  assert.equal(ok2.valid, true);
  assert.equal(ok2.digits, '9876543210');

  const badShort = validateIndianMobile('98765');
  assert.equal(badShort.valid, false);
  assert.ok(badShort.error);

  const badPrefix = validateIndianMobile('1234567890');
  assert.equal(badPrefix.valid, false);
});

test('buildCustomerSummaries and calculateDashboardMetrics compute balances accurately', () => {
  const customers: Customer[] = [
    {
      id: 'SA-1001',
      fullName: 'Ramesh Patel',
      mobile: '9876543210',
      address: 'Main Road, Rampur',
      city: 'Varanasi',
      vehicleNumber: 'UP65AB1234',
      notes: '',
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
    },
    {
      id: 'SA-1002',
      fullName: 'Suresh Yadav',
      mobile: '9123456780',
      address: 'Station Road',
      city: 'Mirzapur',
      vehicleNumber: 'UP63CD5678',
      notes: '',
      createdAt: '2026-12-05T10:00:00.000Z',
      updatedAt: '2026-12-05T10:00:00.000Z',
    },
  ];
  const purchases: Purchase[] = [
    {
      id: 'P1',
      customerId: 'SA-1001',
      productName: 'Tractor Engine Oil',
      description: '15W-40',
      quantity: 2,
      totalPrice: 5000,
      amountPaidAtPurchase: 2000,
      remainingAtPurchase: 3000,
      purchaseDate: '2026-12-10',
      dueDate: '2026-12-20',
      recordedBy: 'Owner',
      createdAt: '2026-12-10T10:00:00.000Z',
    },
    {
      id: 'P2',
      customerId: 'SA-1002',
      productName: 'Brake Pads',
      description: 'Front',
      quantity: 1,
      totalPrice: 1200,
      amountPaidAtPurchase: 1200,
      remainingAtPurchase: 0,
      purchaseDate: '2026-12-27',
      dueDate: '2026-12-27',
      recordedBy: 'Staff',
      createdAt: '2026-12-27T10:00:00.000Z',
    },
  ];
  const payments: Payment[] = [
    {
      id: 'PAY1',
      receiptNumber: 'RCP-2026-001',
      customerId: 'SA-1001',
      amount: 2000,
      paymentDate: '2026-12-10',
      method: 'Cash',
      notes: 'Advance',
      recordedBy: 'Owner',
      createdAt: '2026-12-10T10:00:00.000Z',
    },
    {
      id: 'PAY2',
      receiptNumber: 'RCP-2026-002',
      customerId: 'SA-1002',
      amount: 1200,
      paymentDate: '2026-12-27',
      method: 'UPI',
      notes: '',
      recordedBy: 'Staff',
      createdAt: '2026-12-27T10:00:00.000Z',
    },
  ];

  const summaries = buildCustomerSummaries(customers, purchases, payments, '2026-12-27');
  assert.equal(summaries[0].remainingBalance, 3000);
  assert.equal(summaries[0].status, 'Overdue');
  assert.equal(summaries[1].remainingBalance, 0);
  assert.equal(summaries[1].status, 'Clear');

  const metrics = calculateDashboardMetrics(summaries, payments, '2026-12-27');
  assert.equal(metrics.totalCustomers, 2);
  assert.equal(metrics.totalUdhaar, 6200);
  assert.equal(metrics.totalReceived, 3200);
  assert.equal(metrics.totalRemaining, 3000);
  assert.equal(metrics.todaysPayments, 1200);
  assert.equal(metrics.pendingCustomersCount, 1);
  assert.equal(metrics.overdueCustomersCount, 1);

  assert.equal(filterCustomerSummaries(summaries, 'UP63CD').length, 1);
  assert.equal(filterCustomerSummaries(summaries, '987654').length, 1);
  assert.equal(filterCustomerSummaries(summaries, 'SA-1002').length, 1);
  assert.equal(filterCustomerSummaries(summaries, '', 'overdue').length, 1);
});

test('buildHindiWhatsAppMessage generates exact template and valid wa.me URL', () => {
  const msg = buildHindiWhatsAppMessage({
    customerName: 'राजेश शर्मा',
    productName: 'Castrol Oil 5L',
    totalAmount: 2400,
    paidAmount: 1000,
    remainingAmount: 1400,
    customerAddress: 'रामपुर, वाराणसी',
    dueDate: '2026-12-30',
  });
  assert.ok(msg.includes('नमस्ते राजेश शर्मा जी,'));
  assert.ok(msg.includes('SHIVAM AUTOMOBILES'));
  assert.ok(msg.includes('कुल कीमत: ₹2,400'));
  assert.ok(msg.includes('जमा राशि: ₹1,000'));
  assert.ok(msg.includes('बाकी राशि: ₹1,400'));
  const url = buildWhatsAppUrl('919876543210', msg);
  assert.ok(url.startsWith('https://wa.me/919876543210?text='));
});

test('buildCsvReport includes UTF-8 BOM and properly escapes commas/quotes', () => {
  const csv = buildCsvReport(['Name', 'Note'], [['Patel, "R."', '₹2,400']]);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('"Patel, ""R."""'));
  assert.ok(csv.includes('"₹2,400"'));
});
