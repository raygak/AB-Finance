// ACS Payment Portal Types

// Invoice from ACS (Read-only mirror)
export interface ACSInvoice {
  id: string;
  invoiceNumber: string;
  studentId: string;
  studentName: string;
  parentId: string;
  parentName: string;
  description: string;
  lineItems: InvoiceLineItem[];
  totalAmount: number;
  currency: string;
  dueDate: string;
  issuedDate: string;
  status: 'pending' | 'partial' | 'paid' | 'overdue' | 'cancelled';
  academicYear: string;
  term: string;
  acsReference: string; // Reference from ACS system
  syncedAt: string;
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  category: 'tuition' | 'books' | 'uniform' | 'transport' | 'meals' | 'activities' | 'other';
  quantity: number;
  unitPrice: number;
  total: number;
}

// Payment from ACS (Read-only mirror)
export interface ACSPayment {
  id: string;
  paymentNumber: string;
  invoiceId: string;
  invoiceNumber: string;
  studentId: string;
  studentName: string;
  parentId: string;
  parentName: string;
  amount: number;
  currency: string;
  paymentMethod: 'bank_transfer' | 'card' | 'cash' | 'cheque' | 'e_payment';
  paymentDate: string;
  status: 'pending' | 'confirmed' | 'rejected' | 'refunded';
  acsReference: string;
  transactionId?: string;
  syncedAt: string;
}

// Parent payment submission
export interface PaymentSubmission {
  id: string;
  invoiceId: string;
  invoiceNumber: string;
  parentId: string;
  parentName: string;
  studentId: string;
  studentName: string;
  amount: number;
  currency: string;
  paymentMethod: 'bank_transfer' | 'card' | 'e_payment';
  bankAccountId?: string;
  transactionReference: string;
  paymentDate: string;
  notes?: string;
  attachments: PaymentAttachment[];
  status: 'submitted' | 'under_review' | 'approved' | 'rejected';
  submittedAt: string;
  reviewedAt?: string;
  reviewNotes?: string;
}

export interface PaymentAttachment {
  id: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  uploadedAt: string;
  url: string;
}

// Bank account for school fees (linked to ACS via external_account_id)
export interface BankForSchoolFees {
  id: string;
  externalAccountId: string; // Link to ACS
  bankName: string;
  accountName: string;
  accountNumber: string;
  routingNumber?: string;
  swiftCode?: string;
  iban?: string;
  branch: string;
  country: string;
  currency: string;
  isActive: boolean;
  isPrimary: boolean;
  paymentTypes: ('tuition' | 'fees' | 'donations' | 'activities' | 'all')[];
  instructions?: string;
  createdAt: string;
  updatedAt: string;
  acsLinkedAt?: string;
}

// E-payment instructions from ACS configs
export interface EPaymentConfig {
  id: string;
  provider: string;
  providerLogo?: string;
  displayName: string;
  instructions: string[];
  steps: PaymentStep[];
  supportedCurrencies: string[];
  minAmount?: number;
  maxAmount?: number;
  fees?: PaymentFee;
  contactInfo: {
    email?: string;
    phone?: string;
    website?: string;
  };
  isActive: boolean;
  priority: number;
  acsConfigId: string;
  syncedAt: string;
}

export interface PaymentStep {
  stepNumber: number;
  title: string;
  description: string;
  icon?: string;
}

export interface PaymentFee {
  type: 'fixed' | 'percentage' | 'both';
  fixedAmount?: number;
  percentage?: number;
  currency: string;
}

// Dashboard stats
export interface DashboardStats {
  totalOutstanding: number;
  totalPaid: number;
  pendingPayments: number;
  overdueInvoices: number;
  currency: string;
}

// Student info
export interface Student {
  id: string;
  name: string;
  grade: string;
  class: string;
  parentId: string;
}

// Parent info (current user)
export interface Parent {
  id: string;
  name: string;
  email: string;
  phone: string;
  students: Student[];
}

// Notification
export interface Notification {
  id: string;
  type: 'invoice' | 'payment' | 'reminder' | 'info';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  link?: string;
}
