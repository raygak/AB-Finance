import { v4 as uuidv4 } from 'uuid';
import type {
  ACSInvoice,
  ACSPayment,
  PaymentSubmission,
  BankForSchoolFees,
  EPaymentConfig,
  Parent,
  Notification,
  DashboardStats,
  PaymentAttachment,
} from '../types';
import {
  acsInvoices,
  acsPayments,
  paymentSubmissions as initialSubmissions,
  bankAccounts,
  ePaymentConfigs,
  currentParent,
  notifications as initialNotifications,
} from './mockData';

// Simulated delay for API calls
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// In-memory storage for submissions and notifications (simulating persistence)
let paymentSubmissions = [...initialSubmissions];
let notifications = [...initialNotifications];

// Parent API
export const getCurrentParent = async (): Promise<Parent> => {
  await delay(200);
  return currentParent;
};

// Invoice API (Read-only from ACS)
export const getInvoices = async (parentId: string): Promise<ACSInvoice[]> => {
  await delay(300);
  return acsInvoices.filter(inv => inv.parentId === parentId);
};

export const getInvoiceById = async (id: string): Promise<ACSInvoice | null> => {
  await delay(200);
  return acsInvoices.find(inv => inv.id === id) || null;
};

export const getOutstandingInvoices = async (parentId: string): Promise<ACSInvoice[]> => {
  await delay(300);
  return acsInvoices.filter(
    inv => inv.parentId === parentId && ['pending', 'partial', 'overdue'].includes(inv.status)
  );
};

// Payment API (Read-only from ACS)
export const getPayments = async (parentId: string): Promise<ACSPayment[]> => {
  await delay(300);
  return acsPayments.filter(pay => pay.parentId === parentId);
};

export const getPaymentById = async (id: string): Promise<ACSPayment | null> => {
  await delay(200);
  return acsPayments.find(pay => pay.id === id) || null;
};

export const getPaymentsByInvoice = async (invoiceId: string): Promise<ACSPayment[]> => {
  await delay(200);
  return acsPayments.filter(pay => pay.invoiceId === invoiceId);
};

// Payment Submission API (Parent can create)
export const getPaymentSubmissions = async (parentId: string): Promise<PaymentSubmission[]> => {
  await delay(300);
  return paymentSubmissions.filter(sub => sub.parentId === parentId);
};

export const getSubmissionById = async (id: string): Promise<PaymentSubmission | null> => {
  await delay(200);
  return paymentSubmissions.find(sub => sub.id === id) || null;
};

export const createPaymentSubmission = async (
  submission: Omit<PaymentSubmission, 'id' | 'status' | 'submittedAt'>
): Promise<PaymentSubmission> => {
  await delay(500);
  const newSubmission: PaymentSubmission = {
    ...submission,
    id: `sub-${uuidv4()}`,
    status: 'submitted',
    submittedAt: new Date().toISOString(),
  };
  paymentSubmissions.push(newSubmission);
  return newSubmission;
};

// File upload simulation
export const uploadAttachment = async (file: File): Promise<PaymentAttachment> => {
  await delay(800);
  return {
    id: `att-${uuidv4()}`,
    fileName: file.name,
    fileSize: file.size,
    fileType: file.type,
    uploadedAt: new Date().toISOString(),
    url: `/attachments/${uuidv4()}.${file.name.split('.').pop()}`,
  };
};

// Bank Account API (Read-only from ACS)
export const getBankAccounts = async (): Promise<BankForSchoolFees[]> => {
  await delay(300);
  return bankAccounts.filter(bank => bank.isActive);
};

export const getBankAccountById = async (id: string): Promise<BankForSchoolFees | null> => {
  await delay(200);
  return bankAccounts.find(bank => bank.id === id) || null;
};

export const getPrimaryBankAccount = async (): Promise<BankForSchoolFees | null> => {
  await delay(200);
  return bankAccounts.find(bank => bank.isPrimary && bank.isActive) || null;
};

// E-Payment Config API (Read-only from ACS)
export const getEPaymentConfigs = async (): Promise<EPaymentConfig[]> => {
  await delay(300);
  return ePaymentConfigs
    .filter(config => config.isActive)
    .sort((a, b) => a.priority - b.priority);
};

export const getEPaymentConfigById = async (id: string): Promise<EPaymentConfig | null> => {
  await delay(200);
  return ePaymentConfigs.find(config => config.id === id) || null;
};

// Notification API
export const getNotifications = async (_parentId: string): Promise<Notification[]> => {
  await delay(200);
  return notifications.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};

export const markNotificationAsRead = async (id: string): Promise<void> => {
  await delay(100);
  notifications = notifications.map(n => (n.id === id ? { ...n, isRead: true } : n));
};

export const markAllNotificationsAsRead = async (): Promise<void> => {
  await delay(100);
  notifications = notifications.map(n => ({ ...n, isRead: true }));
};

// Dashboard Stats API
export const getDashboardStats = async (parentId: string): Promise<DashboardStats> => {
  await delay(400);
  
  const parentInvoices = acsInvoices.filter(inv => inv.parentId === parentId);
  const parentPayments = acsPayments.filter(pay => pay.parentId === parentId);
  
  const totalOutstanding = parentInvoices
    .filter(inv => ['pending', 'partial', 'overdue'].includes(inv.status))
    .reduce((sum, inv) => {
      const paidForInvoice = parentPayments
        .filter(pay => pay.invoiceId === inv.id && pay.status === 'confirmed')
        .reduce((s, p) => s + p.amount, 0);
      return sum + (inv.totalAmount - paidForInvoice);
    }, 0);
  
  const totalPaid = parentPayments
    .filter(pay => pay.status === 'confirmed')
    .reduce((sum, pay) => sum + pay.amount, 0);
  
  const pendingPayments = paymentSubmissions.filter(
    sub => sub.parentId === parentId && ['submitted', 'under_review'].includes(sub.status)
  ).length;
  
  const overdueInvoices = parentInvoices.filter(inv => inv.status === 'overdue').length;
  
  return {
    totalOutstanding,
    totalPaid,
    pendingPayments,
    overdueInvoices,
    currency: 'USD',
  };
};
