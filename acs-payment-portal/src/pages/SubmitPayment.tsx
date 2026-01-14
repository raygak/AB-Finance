import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Upload,
  X,
  FileText,
  Image,
  CheckCircle,
  AlertCircle,
  CreditCard,
  Building2,
  Wallet,
  Calendar,
  DollarSign,
  Send,
  Loader2,
} from 'lucide-react';
import {
  getOutstandingInvoices,
  getBankAccounts,
  getCurrentParent,
  createPaymentSubmission,
  uploadAttachment,
} from '../data/api';
import type { ACSInvoice, BankForSchoolFees, Parent, PaymentAttachment } from '../types';
import { formatCurrency, formatDate, formatFileSize } from '../utils/format';

const SubmitPayment: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const preSelectedInvoice = location.state as { invoiceId?: string; invoiceNumber?: string } | null;

  const [invoices, setInvoices] = useState<ACSInvoice[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankForSchoolFees[]>([]);
  const [parent, setParent] = useState<Parent | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // Form state
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'bank_transfer' | 'card' | 'e_payment'>('bank_transfer');
  const [selectedBankId, setSelectedBankId] = useState<string>('');
  const [transactionRef, setTransactionRef] = useState<string>('');
  const [paymentDate, setPaymentDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState<string>('');
  const [attachments, setAttachments] = useState<PaymentAttachment[]>([]);
  const [uploadingFiles, setUploadingFiles] = useState<File[]>([]);
  const [dragOver, setDragOver] = useState(false);

  // Form errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const loadData = async () => {
      try {
        const [invoicesData, banksData, parentData] = await Promise.all([
          getOutstandingInvoices('parent-001'),
          getBankAccounts(),
          getCurrentParent(),
        ]);
        setInvoices(invoicesData);
        setBankAccounts(banksData);
        setParent(parentData);

        if (preSelectedInvoice?.invoiceId) {
          setSelectedInvoiceId(preSelectedInvoice.invoiceId);
        }

        // Auto-select primary bank account
        const primaryBank = banksData.find(b => b.isPrimary);
        if (primaryBank) {
          setSelectedBankId(primaryBank.id);
        }
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [preSelectedInvoice]);

  const selectedInvoice = invoices.find(inv => inv.id === selectedInvoiceId);

  const handleFileDrop = useCallback(async (files: FileList) => {
    const validFiles = Array.from(files).filter(file => {
      const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'];
      const maxSize = 10 * 1024 * 1024; // 10MB
      return validTypes.includes(file.type) && file.size <= maxSize;
    });

    if (validFiles.length === 0) return;

    setUploadingFiles(prev => [...prev, ...validFiles]);

    for (const file of validFiles) {
      try {
        const attachment = await uploadAttachment(file);
        setAttachments(prev => [...prev, attachment]);
      } catch (error) {
        console.error('Upload failed:', error);
      } finally {
        setUploadingFiles(prev => prev.filter(f => f !== file));
      }
    }
  }, []);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFileDrop(e.dataTransfer.files);
  };

  const removeAttachment = (id: string) => {
    setAttachments(prev => prev.filter(a => a.id !== id));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!selectedInvoiceId) {
      newErrors.invoice = 'Please select an invoice';
    }
    if (!amount || parseFloat(amount) <= 0) {
      newErrors.amount = 'Please enter a valid amount';
    } else if (selectedInvoice && parseFloat(amount) > selectedInvoice.totalAmount) {
      newErrors.amount = 'Amount cannot exceed invoice total';
    }
    if (paymentMethod === 'bank_transfer' && !selectedBankId) {
      newErrors.bank = 'Please select a bank account';
    }
    if (!transactionRef.trim()) {
      newErrors.transactionRef = 'Please enter a transaction reference';
    }
    if (!paymentDate) {
      newErrors.paymentDate = 'Please select a payment date';
    }
    if (attachments.length === 0) {
      newErrors.attachments = 'Please upload at least one proof of payment';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm() || !parent || !selectedInvoice) return;

    setSubmitting(true);
    try {
      await createPaymentSubmission({
        invoiceId: selectedInvoiceId,
        invoiceNumber: selectedInvoice.invoiceNumber,
        parentId: parent.id,
        parentName: parent.name,
        studentId: selectedInvoice.studentId,
        studentName: selectedInvoice.studentName,
        amount: parseFloat(amount),
        currency: selectedInvoice.currency,
        paymentMethod,
        bankAccountId: selectedBankId || undefined,
        transactionReference: transactionRef,
        paymentDate,
        notes: notes || undefined,
        attachments,
      });
      setSuccess(true);
    } catch (error) {
      console.error('Submission failed:', error);
      setErrors({ submit: 'Failed to submit payment. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
      </div>
    );
  }

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <div className="rounded-full bg-emerald-100 p-6">
          <CheckCircle className="h-16 w-16 text-emerald-600" />
        </div>
        <h2 className="mt-6 text-2xl font-bold text-slate-800">Payment Submitted!</h2>
        <p className="mt-2 text-center text-slate-500 max-w-md">
          Your payment submission has been received and is being reviewed by our finance team.
          You'll be notified once it's approved.
        </p>
        <div className="mt-8 flex gap-4">
          <button
            onClick={() => navigate('/payments')}
            className="rounded-xl bg-indigo-600 px-6 py-3 font-medium text-white hover:bg-indigo-700"
          >
            View My Submissions
          </button>
          <button
            onClick={() => {
              setSuccess(false);
              setSelectedInvoiceId('');
              setAmount('');
              setTransactionRef('');
              setNotes('');
              setAttachments([]);
            }}
            className="rounded-xl border border-slate-200 px-6 py-3 font-medium text-slate-700 hover:bg-slate-50"
          >
            Submit Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Submit Payment</h1>
        <p className="mt-1 text-slate-500">Upload proof of payment for verification</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left Column */}
          <div className="space-y-6">
            {/* Invoice Selection */}
            <div className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-800">
                <FileText className="h-5 w-5 text-indigo-600" />
                Select Invoice
              </h2>

              <div className="mt-4 space-y-3">
                {invoices.length === 0 ? (
                  <div className="rounded-xl bg-emerald-50 p-4 text-center">
                    <CheckCircle className="mx-auto h-8 w-8 text-emerald-500" />
                    <p className="mt-2 font-medium text-emerald-700">All invoices are paid!</p>
                  </div>
                ) : (
                  invoices.map(invoice => (
                    <label
                      key={invoice.id}
                      className={`block cursor-pointer rounded-xl border-2 p-4 transition-all ${
                        selectedInvoiceId === invoice.id
                          ? 'border-indigo-500 bg-indigo-50'
                          : 'border-slate-200 hover:border-indigo-200 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="invoice"
                        value={invoice.id}
                        checked={selectedInvoiceId === invoice.id}
                        onChange={e => {
                          setSelectedInvoiceId(e.target.value);
                          setAmount(invoice.totalAmount.toString());
                        }}
                        className="sr-only"
                      />
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-slate-800">{invoice.invoiceNumber}</p>
                          <p className="text-sm text-slate-500">
                            {invoice.studentName} • Due {formatDate(invoice.dueDate)}
                          </p>
                        </div>
                        <p className="text-lg font-bold text-slate-800">
                          {formatCurrency(invoice.totalAmount)}
                        </p>
                      </div>
                    </label>
                  ))
                )}
              </div>
              {errors.invoice && (
                <p className="mt-2 text-sm text-red-600">{errors.invoice}</p>
              )}
            </div>

            {/* Payment Method */}
            <div className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-800">
                <CreditCard className="h-5 w-5 text-indigo-600" />
                Payment Method
              </h2>

              <div className="mt-4 grid grid-cols-3 gap-3">
                {[
                  { value: 'bank_transfer', label: 'Bank Transfer', icon: Building2 },
                  { value: 'card', label: 'Card', icon: CreditCard },
                  { value: 'e_payment', label: 'E-Payment', icon: Wallet },
                ].map(method => (
                  <button
                    key={method.value}
                    type="button"
                    onClick={() => setPaymentMethod(method.value as typeof paymentMethod)}
                    className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all ${
                      paymentMethod === method.value
                        ? 'border-indigo-500 bg-indigo-50'
                        : 'border-slate-200 hover:border-indigo-200'
                    }`}
                  >
                    <method.icon
                      className={`h-6 w-6 ${
                        paymentMethod === method.value ? 'text-indigo-600' : 'text-slate-400'
                      }`}
                    />
                    <span
                      className={`text-sm font-medium ${
                        paymentMethod === method.value ? 'text-indigo-600' : 'text-slate-600'
                      }`}
                    >
                      {method.label}
                    </span>
                  </button>
                ))}
              </div>

              {paymentMethod === 'bank_transfer' && (
                <div className="mt-4">
                  <label className="block text-sm font-medium text-slate-700">
                    Bank Account Used
                  </label>
                  <select
                    value={selectedBankId}
                    onChange={e => setSelectedBankId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    <option value="">Select bank account</option>
                    {bankAccounts.map(bank => (
                      <option key={bank.id} value={bank.id}>
                        {bank.bankName} - {bank.accountName} ({bank.accountNumber})
                      </option>
                    ))}
                  </select>
                  {errors.bank && (
                    <p className="mt-1 text-sm text-red-600">{errors.bank}</p>
                  )}
                </div>
              )}
            </div>

            {/* Payment Details */}
            <div className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-800">
                <DollarSign className="h-5 w-5 text-indigo-600" />
                Payment Details
              </h2>

              <div className="mt-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Amount Paid
                  </label>
                  <div className="relative mt-1">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">$</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={amount}
                      onChange={e => setAmount(e.target.value)}
                      placeholder="0.00"
                      className="w-full rounded-xl border border-slate-200 py-3 pl-8 pr-4 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                  {errors.amount && (
                    <p className="mt-1 text-sm text-red-600">{errors.amount}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Transaction Reference / Confirmation Number
                  </label>
                  <input
                    type="text"
                    value={transactionRef}
                    onChange={e => setTransactionRef(e.target.value)}
                    placeholder="e.g., TXN-123456789"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                  {errors.transactionRef && (
                    <p className="mt-1 text-sm text-red-600">{errors.transactionRef}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Payment Date
                  </label>
                  <div className="relative mt-1">
                    <Calendar className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="date"
                      value={paymentDate}
                      onChange={e => setPaymentDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 py-3 pl-12 pr-4 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                  {errors.paymentDate && (
                    <p className="mt-1 text-sm text-red-600">{errors.paymentDate}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Notes (Optional)
                  </label>
                  <textarea
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    rows={3}
                    placeholder="Any additional information..."
                    className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* File Upload */}
            <div className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-800">
                <Upload className="h-5 w-5 text-indigo-600" />
                Proof of Payment
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Upload receipt, screenshot, or bank statement
              </p>

              {/* Drag & Drop Zone */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`mt-4 rounded-xl border-2 border-dashed p-8 text-center transition-all ${
                  dragOver
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-slate-200 hover:border-indigo-300'
                }`}
              >
                <Upload
                  className={`mx-auto h-12 w-12 ${
                    dragOver ? 'text-indigo-500' : 'text-slate-300'
                  }`}
                />
                <p className="mt-4 text-sm text-slate-600">
                  Drag & drop files here, or{' '}
                  <label className="cursor-pointer font-medium text-indigo-600 hover:text-indigo-700">
                    browse
                    <input
                      type="file"
                      multiple
                      accept="image/*,.pdf"
                      onChange={e => e.target.files && handleFileDrop(e.target.files)}
                      className="sr-only"
                    />
                  </label>
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  Supports: JPG, PNG, GIF, PDF (max 10MB)
                </p>
              </div>

              {errors.attachments && (
                <p className="mt-2 text-sm text-red-600">{errors.attachments}</p>
              )}

              {/* Uploading Files */}
              {uploadingFiles.length > 0 && (
                <div className="mt-4 space-y-2">
                  {uploadingFiles.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 rounded-xl bg-slate-50 p-3"
                    >
                      <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
                      <span className="text-sm text-slate-600">Uploading {file.name}...</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Uploaded Files */}
              {attachments.length > 0 && (
                <div className="mt-4 space-y-2">
                  {attachments.map(attachment => (
                    <div
                      key={attachment.id}
                      className="flex items-center gap-3 rounded-xl bg-emerald-50 p-3"
                    >
                      {attachment.fileType.startsWith('image/') ? (
                        <Image className="h-5 w-5 text-emerald-600" />
                      ) : (
                        <FileText className="h-5 w-5 text-emerald-600" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-sm font-medium text-slate-800">
                          {attachment.fileName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {formatFileSize(attachment.fileSize)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeAttachment(attachment.id)}
                        className="rounded-lg p-1 text-slate-400 hover:bg-white hover:text-red-500"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Summary */}
            {selectedInvoice && (
              <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 p-6 text-white shadow-lg shadow-indigo-500/30">
                <h3 className="text-lg font-semibold">Payment Summary</h3>

                <div className="mt-4 space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-indigo-200">Invoice</span>
                    <span className="font-medium">{selectedInvoice.invoiceNumber}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-indigo-200">Student</span>
                    <span className="font-medium">{selectedInvoice.studentName}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-indigo-200">Invoice Total</span>
                    <span className="font-medium">
                      {formatCurrency(selectedInvoice.totalAmount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-indigo-200">Payment Amount</span>
                    <span className="font-medium">
                      {amount ? formatCurrency(parseFloat(amount)) : '-'}
                    </span>
                  </div>

                  <div className="border-t border-white/20 pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-indigo-200">Payment Method</span>
                      <span className="font-medium capitalize">
                        {paymentMethod.replace('_', ' ')}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-indigo-200">Attachments</span>
                    <span className="font-medium">{attachments.length} file(s)</span>
                  </div>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting || invoices.length === 0}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 py-4 font-semibold text-white shadow-lg shadow-emerald-500/30 transition-all hover:from-emerald-600 hover:to-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="h-5 w-5" />
                  Submit Payment
                </>
              )}
            </button>

            {errors.submit && (
              <div className="flex items-center gap-2 rounded-xl bg-red-50 p-4 text-red-700">
                <AlertCircle className="h-5 w-5" />
                <p className="text-sm">{errors.submit}</p>
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};

export default SubmitPayment;
