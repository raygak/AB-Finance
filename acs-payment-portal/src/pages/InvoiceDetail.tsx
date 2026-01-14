import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  User,
  FileText,
  Download,
  Share2,
  CreditCard,
  GraduationCap,
  Book,
  Shirt,
  Bus,
  Utensils,
  Trophy,
  Circle,
  RefreshCw,
  Clock,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { getInvoiceById, getPaymentsByInvoice } from '../data/api';
import type { ACSInvoice, ACSPayment } from '../types';
import { formatCurrency, formatDate, formatDateTime, getStatusColor } from '../utils/format';

const categoryIcons: Record<string, React.FC<{ className?: string }>> = {
  tuition: GraduationCap,
  books: Book,
  uniform: Shirt,
  transport: Bus,
  meals: Utensils,
  activities: Trophy,
  other: Circle,
};

const InvoiceDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState<ACSInvoice | null>(null);
  const [payments, setPayments] = useState<ACSPayment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      if (!id) return;
      try {
        const [invoiceData, paymentsData] = await Promise.all([
          getInvoiceById(id),
          getPaymentsByInvoice(id),
        ]);
        setInvoice(invoiceData);
        setPayments(paymentsData);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <FileText className="h-16 w-16 text-slate-300" />
        <h2 className="mt-4 text-xl font-semibold text-slate-800">Invoice not found</h2>
        <p className="mt-2 text-slate-500">The invoice you're looking for doesn't exist.</p>
        <Link
          to="/invoices"
          className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 text-white hover:bg-indigo-700"
        >
          Back to Invoices
        </Link>
      </div>
    );
  }

  const totalPaid = payments
    .filter(p => p.status === 'confirmed')
    .reduce((sum, p) => sum + p.amount, 0);
  const remainingBalance = invoice.totalAmount - totalPaid;

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-slate-600 hover:text-slate-800"
      >
        <ArrowLeft className="h-5 w-5" />
        <span>Back to Invoices</span>
      </button>

      {/* Header Card */}
      <div className="overflow-hidden rounded-2xl bg-white shadow-lg shadow-slate-200/50">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold">{invoice.invoiceNumber}</h1>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    invoice.status === 'paid'
                      ? 'bg-emerald-500/20 text-emerald-100'
                      : invoice.status === 'overdue'
                      ? 'bg-red-500/20 text-red-100'
                      : 'bg-white/20 text-white'
                  }`}
                >
                  {invoice.status.toUpperCase()}
                </span>
              </div>
              <p className="mt-2 text-indigo-200">{invoice.description}</p>
            </div>
            <div className="flex gap-2">
              <button className="rounded-xl bg-white/10 p-3 backdrop-blur-sm hover:bg-white/20">
                <Download className="h-5 w-5" />
              </button>
              <button className="rounded-xl bg-white/10 p-3 backdrop-blur-sm hover:bg-white/20">
                <Share2 className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-6 text-sm">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-indigo-300" />
              <span className="text-indigo-200">Student:</span>
              <span className="font-medium">{invoice.studentName}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-indigo-300" />
              <span className="text-indigo-200">Issued:</span>
              <span className="font-medium">{formatDate(invoice.issuedDate)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-indigo-300" />
              <span className="text-indigo-200">Due:</span>
              <span className="font-medium">{formatDate(invoice.dueDate)}</span>
            </div>
          </div>
        </div>

        {/* ACS Reference */}
        <div className="border-b border-slate-100 bg-slate-50/50 px-6 py-3">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <RefreshCw className="h-4 w-4" />
            <span>ACS Reference: {invoice.acsReference}</span>
            <span className="mx-2">•</span>
            <span>Synced: {formatDateTime(invoice.syncedAt)}</span>
          </div>
        </div>

        {/* Amount Summary */}
        <div className="grid gap-4 p-6 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-100 p-4">
            <p className="text-sm text-slate-500">Total Amount</p>
            <p className="mt-1 text-2xl font-bold text-slate-800">
              {formatCurrency(invoice.totalAmount)}
            </p>
          </div>
          <div className="rounded-xl bg-emerald-100 p-4">
            <p className="text-sm text-emerald-600">Amount Paid</p>
            <p className="mt-1 text-2xl font-bold text-emerald-700">
              {formatCurrency(totalPaid)}
            </p>
          </div>
          <div
            className={`rounded-xl p-4 ${
              remainingBalance > 0 ? 'bg-amber-100' : 'bg-emerald-100'
            }`}
          >
            <p className={`text-sm ${remainingBalance > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
              Remaining Balance
            </p>
            <p
              className={`mt-1 text-2xl font-bold ${
                remainingBalance > 0 ? 'text-amber-700' : 'text-emerald-700'
              }`}
            >
              {formatCurrency(remainingBalance)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Line Items */}
        <div className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50">
          <h2 className="text-lg font-semibold text-slate-800">Invoice Items</h2>
          <div className="mt-4 space-y-3">
            {invoice.lineItems.map(item => {
              const Icon = categoryIcons[item.category] || Circle;
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 p-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="rounded-lg bg-indigo-100 p-2">
                      <Icon className="h-5 w-5 text-indigo-600" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-800">{item.description}</p>
                      <p className="text-sm text-slate-500">
                        {item.quantity > 1 ? `${item.quantity} × ${formatCurrency(item.unitPrice)}` : item.category}
                      </p>
                    </div>
                  </div>
                  <p className="font-semibold text-slate-800">{formatCurrency(item.total)}</p>
                </div>
              );
            })}

            <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4">
              <p className="font-semibold text-slate-800">Total</p>
              <p className="text-xl font-bold text-slate-800">
                {formatCurrency(invoice.totalAmount)}
              </p>
            </div>
          </div>
        </div>

        {/* Payment History */}
        <div className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-800">Payment History</h2>
            {remainingBalance > 0 && (
              <Link
                to="/submit-payment"
                state={{ invoiceId: invoice.id, invoiceNumber: invoice.invoiceNumber }}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Make Payment
              </Link>
            )}
          </div>

          <div className="mt-4 space-y-3">
            {payments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="rounded-full bg-slate-100 p-4">
                  <CreditCard className="h-8 w-8 text-slate-400" />
                </div>
                <p className="mt-4 font-medium text-slate-800">No payments yet</p>
                <p className="text-sm text-slate-500">Payments will appear here once recorded</p>
              </div>
            ) : (
              payments.map(payment => (
                <div
                  key={payment.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 p-4"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`rounded-lg p-2 ${
                        payment.status === 'confirmed'
                          ? 'bg-emerald-100'
                          : payment.status === 'rejected'
                          ? 'bg-red-100'
                          : 'bg-amber-100'
                      }`}
                    >
                      {payment.status === 'confirmed' ? (
                        <CheckCircle className="h-5 w-5 text-emerald-600" />
                      ) : payment.status === 'rejected' ? (
                        <AlertCircle className="h-5 w-5 text-red-600" />
                      ) : (
                        <Clock className="h-5 w-5 text-amber-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-slate-800">{payment.paymentNumber}</p>
                      <p className="text-sm text-slate-500">
                        {formatDate(payment.paymentDate)} • {payment.paymentMethod.replace('_', ' ')}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-800">{formatCurrency(payment.amount)}</p>
                    <span className={`text-xs font-medium ${getStatusColor(payment.status)} rounded-full px-2 py-0.5`}>
                      {payment.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Invoice Details */}
      <div className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50">
        <h2 className="text-lg font-semibold text-slate-800">Invoice Details</h2>
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-sm text-slate-500">Academic Year</p>
            <p className="mt-1 font-medium text-slate-800">{invoice.academicYear}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Term</p>
            <p className="mt-1 font-medium text-slate-800">{invoice.term}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Currency</p>
            <p className="mt-1 font-medium text-slate-800">{invoice.currency}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Parent</p>
            <p className="mt-1 font-medium text-slate-800">{invoice.parentName}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceDetail;
