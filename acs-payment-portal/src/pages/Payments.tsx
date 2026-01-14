import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CreditCard,
  Search,
  Calendar,
  CheckCircle,
  Clock,
  XCircle,
  RotateCcw,
  ArrowUpRight,
  FileText,
  RefreshCw,
  Building2,
  Wallet,
  Banknote,
} from 'lucide-react';
import { getPayments, getPaymentSubmissions } from '../data/api';
import type { ACSPayment, PaymentSubmission } from '../types';
import { formatCurrency, formatDate, formatDateTime, getStatusColor } from '../utils/format';

const paymentMethodIcons: Record<string, React.FC<{ className?: string }>> = {
  bank_transfer: Building2,
  card: CreditCard,
  cash: Banknote,
  cheque: FileText,
  e_payment: Wallet,
};

const Payments: React.FC = () => {
  const [payments, setPayments] = useState<ACSPayment[]>([]);
  const [submissions, setSubmissions] = useState<PaymentSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'confirmed' | 'submissions'>('confirmed');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [paymentsData, submissionsData] = await Promise.all([
          getPayments('parent-001'),
          getPaymentSubmissions('parent-001'),
        ]);
        setPayments(paymentsData);
        setSubmissions(submissionsData);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const filteredPayments = payments.filter(
    payment =>
      payment.paymentNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredSubmissions = submissions.filter(
    submission =>
      submission.transactionReference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      submission.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      submission.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getPaymentIcon = (method: string) => {
    const Icon = paymentMethodIcons[method] || CreditCard;
    return <Icon className="h-5 w-5" />;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
      case 'approved':
        return <CheckCircle className="h-5 w-5 text-emerald-500" />;
      case 'pending':
      case 'submitted':
      case 'under_review':
        return <Clock className="h-5 w-5 text-amber-500" />;
      case 'rejected':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'refunded':
        return <RotateCcw className="h-5 w-5 text-purple-500" />;
      default:
        return <Clock className="h-5 w-5 text-slate-400" />;
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
      </div>
    );
  }

  const totalConfirmed = payments
    .filter(p => p.status === 'confirmed')
    .reduce((sum, p) => sum + p.amount, 0);

  const pendingSubmissions = submissions.filter(s => 
    ['submitted', 'under_review'].includes(s.status)
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Payments</h1>
          <p className="mt-1 text-slate-500">View payment history and submissions</p>
        </div>
        <Link
          to="/submit-payment"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 font-medium text-white shadow-lg shadow-indigo-500/30 hover:from-indigo-700 hover:to-purple-700"
        >
          <ArrowUpRight className="h-5 w-5" />
          Submit Payment
        </Link>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-6 text-white shadow-lg shadow-emerald-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-emerald-100">Total Confirmed</p>
              <p className="mt-2 text-3xl font-bold">{formatCurrency(totalConfirmed)}</p>
            </div>
            <div className="rounded-xl bg-white/20 p-3">
              <CheckCircle className="h-8 w-8" />
            </div>
          </div>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 p-6 text-white shadow-lg shadow-amber-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-amber-100">Pending Review</p>
              <p className="mt-2 text-3xl font-bold">{pendingSubmissions}</p>
            </div>
            <div className="rounded-xl bg-white/20 p-3">
              <Clock className="h-8 w-8" />
            </div>
          </div>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 p-6 text-white shadow-lg shadow-indigo-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-indigo-100">Total Transactions</p>
              <p className="mt-2 text-3xl font-bold">{payments.length + submissions.length}</p>
            </div>
            <div className="rounded-xl bg-white/20 p-3">
              <CreditCard className="h-8 w-8" />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 rounded-xl bg-slate-100 p-1">
        <button
          onClick={() => setActiveTab('confirmed')}
          className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-medium transition-all ${
            activeTab === 'confirmed'
              ? 'bg-white text-indigo-600 shadow'
              : 'text-slate-600 hover:text-slate-800'
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            <RefreshCw className="h-4 w-4" />
            Confirmed from ACS ({payments.length})
          </div>
        </button>
        <button
          onClick={() => setActiveTab('submissions')}
          className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-medium transition-all ${
            activeTab === 'submissions'
              ? 'bg-white text-indigo-600 shadow'
              : 'text-slate-600 hover:text-slate-800'
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            <ArrowUpRight className="h-4 w-4" />
            My Submissions ({submissions.length})
          </div>
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder={`Search ${activeTab === 'confirmed' ? 'payments' : 'submissions'}...`}
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
      </div>

      {/* Content */}
      {activeTab === 'confirmed' ? (
        <div className="space-y-4">
          {filteredPayments.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl bg-white py-16 shadow-lg shadow-slate-200/50">
              <div className="rounded-full bg-slate-100 p-4">
                <CreditCard className="h-8 w-8 text-slate-400" />
              </div>
              <p className="mt-4 font-medium text-slate-800">No confirmed payments found</p>
              <p className="text-sm text-slate-500">Payments synced from ACS will appear here</p>
            </div>
          ) : (
            filteredPayments.map(payment => (
              <div
                key={payment.id}
                className="overflow-hidden rounded-2xl bg-white shadow-lg shadow-slate-200/50 transition-all hover:shadow-xl"
              >
                <div className="flex items-center">
                  <div
                    className={`hidden sm:block w-1.5 self-stretch ${
                      payment.status === 'confirmed'
                        ? 'bg-emerald-500'
                        : payment.status === 'rejected'
                        ? 'bg-red-500'
                        : 'bg-amber-500'
                    }`}
                  />
                  <div className="flex flex-1 flex-col gap-4 p-6 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-4 flex-1">
                      <div
                        className={`rounded-xl p-3 ${
                          payment.status === 'confirmed'
                            ? 'bg-emerald-100'
                            : payment.status === 'rejected'
                            ? 'bg-red-100'
                            : 'bg-amber-100'
                        }`}
                      >
                        {getStatusIcon(payment.status)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-slate-800">{payment.paymentNumber}</h3>
                          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(payment.status)}`}>
                            {payment.status}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-slate-500">
                          {payment.studentName} • Invoice {payment.invoiceNumber}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-6">
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        {getPaymentIcon(payment.paymentMethod)}
                        <span className="capitalize">{payment.paymentMethod.replace('_', ' ')}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Calendar className="h-4 w-4" />
                        <span>{formatDate(payment.paymentDate)}</span>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-emerald-600">
                          {formatCurrency(payment.amount)}
                        </p>
                        {payment.transactionId && (
                          <p className="text-xs text-slate-400">TXN: {payment.transactionId}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* ACS Reference footer */}
                <div className="border-t border-slate-100 bg-slate-50/50 px-6 py-2 text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <RefreshCw className="h-3 w-3" />
                    <span>ACS: {payment.acsReference}</span>
                    <span className="mx-2">•</span>
                    <span>Synced: {formatDateTime(payment.syncedAt)}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredSubmissions.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl bg-white py-16 shadow-lg shadow-slate-200/50">
              <div className="rounded-full bg-slate-100 p-4">
                <ArrowUpRight className="h-8 w-8 text-slate-400" />
              </div>
              <p className="mt-4 font-medium text-slate-800">No submissions yet</p>
              <p className="text-sm text-slate-500">Your payment submissions will appear here</p>
              <Link
                to="/submit-payment"
                className="mt-4 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Submit Payment
              </Link>
            </div>
          ) : (
            filteredSubmissions.map(submission => (
              <div
                key={submission.id}
                className="overflow-hidden rounded-2xl bg-white shadow-lg shadow-slate-200/50 transition-all hover:shadow-xl"
              >
                <div className="flex items-center">
                  <div
                    className={`hidden sm:block w-1.5 self-stretch ${
                      submission.status === 'approved'
                        ? 'bg-emerald-500'
                        : submission.status === 'rejected'
                        ? 'bg-red-500'
                        : 'bg-amber-500'
                    }`}
                  />
                  <div className="flex flex-1 flex-col gap-4 p-6 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-4 flex-1">
                      <div
                        className={`rounded-xl p-3 ${
                          submission.status === 'approved'
                            ? 'bg-emerald-100'
                            : submission.status === 'rejected'
                            ? 'bg-red-100'
                            : 'bg-amber-100'
                        }`}
                      >
                        {getStatusIcon(submission.status)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-slate-800">
                            Ref: {submission.transactionReference}
                          </h3>
                          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(submission.status)}`}>
                            {submission.status.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-slate-500">
                          {submission.studentName} • Invoice {submission.invoiceNumber}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-6">
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        {getPaymentIcon(submission.paymentMethod)}
                        <span className="capitalize">{submission.paymentMethod.replace('_', ' ')}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Calendar className="h-4 w-4" />
                        <span>{formatDate(submission.paymentDate)}</span>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-indigo-600">
                          {formatCurrency(submission.amount)}
                        </p>
                        {submission.attachments.length > 0 && (
                          <p className="text-xs text-slate-400">
                            {submission.attachments.length} attachment(s)
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {submission.notes && (
                  <div className="border-t border-slate-100 bg-slate-50/50 px-6 py-2 text-sm text-slate-600">
                    <span className="text-slate-400">Note:</span> {submission.notes}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Payments;
