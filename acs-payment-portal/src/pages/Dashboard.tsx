import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  TrendingUp,
  Clock,
  AlertTriangle,
  ArrowRight,
  FileText,
  CreditCard,
  Calendar,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
} from 'lucide-react';
import {
  getDashboardStats,
  getOutstandingInvoices,
  getPayments,
  getCurrentParent,
} from '../data/api';
import type { DashboardStats, ACSInvoice, ACSPayment, Parent } from '../types';
import { formatCurrency, formatDate, getStatusColor, isDueSoon, isOverdue } from '../utils/format';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [invoices, setInvoices] = useState<ACSInvoice[]>([]);
  const [payments, setPayments] = useState<ACSPayment[]>([]);
  const [parent, setParent] = useState<Parent | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [statsData, invoicesData, paymentsData, parentData] = await Promise.all([
          getDashboardStats('parent-001'),
          getOutstandingInvoices('parent-001'),
          getPayments('parent-001'),
          getCurrentParent(),
        ]);
        setStats(statsData);
        setInvoices(invoicesData);
        setPayments(paymentsData.slice(0, 3));
        setParent(parentData);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
      </div>
    );
  }

  const statCards = [
    {
      title: 'Outstanding Balance',
      value: formatCurrency(stats?.totalOutstanding || 0),
      icon: DollarSign,
      trend: 'needs attention',
      color: 'from-rose-500 to-pink-600',
      bgLight: 'bg-rose-50',
      iconColor: 'text-rose-500',
    },
    {
      title: 'Total Paid (Year)',
      value: formatCurrency(stats?.totalPaid || 0),
      icon: TrendingUp,
      trend: 'this academic year',
      color: 'from-emerald-500 to-teal-600',
      bgLight: 'bg-emerald-50',
      iconColor: 'text-emerald-500',
    },
    {
      title: 'Pending Submissions',
      value: stats?.pendingPayments || 0,
      icon: Clock,
      trend: 'under review',
      color: 'from-amber-500 to-orange-600',
      bgLight: 'bg-amber-50',
      iconColor: 'text-amber-500',
    },
    {
      title: 'Overdue Invoices',
      value: stats?.overdueInvoices || 0,
      icon: AlertTriangle,
      trend: 'requires action',
      color: 'from-red-500 to-rose-600',
      bgLight: 'bg-red-50',
      iconColor: 'text-red-500',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 p-8 text-white shadow-2xl shadow-indigo-500/30">
        <div className="absolute right-0 top-0 h-64 w-64 translate-x-1/3 -translate-y-1/3 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-48 w-48 -translate-x-1/3 translate-y-1/3 rounded-full bg-purple-500/20 blur-2xl" />
        
        <div className="relative">
          <h1 className="text-3xl font-bold">Welcome back, {parent?.name?.split(' ')[0]}! 👋</h1>
          <p className="mt-2 text-indigo-200">
            Here's an overview of your children's school finances
          </p>
          
          <div className="mt-6 flex flex-wrap gap-4">
            {parent?.students.map(student => (
              <div
                key={student.id}
                className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
                  <Users className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="font-medium">{student.name}</p>
                  <p className="text-sm text-indigo-200">{student.grade} • {student.class}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, index) => (
          <div
            key={index}
            className="group relative overflow-hidden rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50 transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">{stat.title}</p>
                <p className="mt-2 text-3xl font-bold text-slate-800">{stat.value}</p>
                <p className="mt-1 text-xs text-slate-400">{stat.trend}</p>
              </div>
              <div className={`rounded-xl ${stat.bgLight} p-3`}>
                <stat.icon className={`h-6 w-6 ${stat.iconColor}`} />
              </div>
            </div>
            <div
              className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${stat.color} opacity-0 transition-opacity group-hover:opacity-100`}
            />
          </div>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Outstanding Invoices */}
        <div className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-indigo-100 p-2.5">
                <FileText className="h-5 w-5 text-indigo-600" />
              </div>
              <h2 className="text-lg font-semibold text-slate-800">Outstanding Invoices</h2>
            </div>
            <Link
              to="/invoices"
              className="flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="space-y-4">
            {invoices.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="rounded-full bg-emerald-100 p-4">
                  <FileText className="h-8 w-8 text-emerald-600" />
                </div>
                <p className="mt-4 font-medium text-slate-800">All caught up!</p>
                <p className="text-sm text-slate-500">No outstanding invoices</p>
              </div>
            ) : (
              invoices.map(invoice => (
                <Link
                  key={invoice.id}
                  to={`/invoices/${invoice.id}`}
                  className="group flex items-center justify-between rounded-xl border border-slate-100 p-4 transition-all hover:border-indigo-200 hover:bg-indigo-50/50"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`rounded-lg p-2 ${
                        isOverdue(invoice.dueDate)
                          ? 'bg-red-100'
                          : isDueSoon(invoice.dueDate)
                          ? 'bg-amber-100'
                          : 'bg-slate-100'
                      }`}
                    >
                      <Calendar
                        className={`h-5 w-5 ${
                          isOverdue(invoice.dueDate)
                            ? 'text-red-600'
                            : isDueSoon(invoice.dueDate)
                            ? 'text-amber-600'
                            : 'text-slate-600'
                        }`}
                      />
                    </div>
                    <div>
                      <p className="font-medium text-slate-800">{invoice.invoiceNumber}</p>
                      <p className="text-sm text-slate-500">
                        {invoice.studentName} • Due {formatDate(invoice.dueDate)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-800">
                      {formatCurrency(invoice.totalAmount)}
                    </p>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(
                        invoice.status
                      )}`}
                    >
                      {invoice.status}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Recent Payments */}
        <div className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-100 p-2.5">
                <CreditCard className="h-5 w-5 text-emerald-600" />
              </div>
              <h2 className="text-lg font-semibold text-slate-800">Recent Payments</h2>
            </div>
            <Link
              to="/payments"
              className="flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="space-y-4">
            {payments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="rounded-full bg-slate-100 p-4">
                  <CreditCard className="h-8 w-8 text-slate-400" />
                </div>
                <p className="mt-4 font-medium text-slate-800">No payments yet</p>
                <p className="text-sm text-slate-500">Your payment history will appear here</p>
              </div>
            ) : (
              payments.map(payment => (
                <div
                  key={payment.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 p-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="rounded-lg bg-emerald-100 p-2">
                      {payment.status === 'confirmed' ? (
                        <ArrowUpRight className="h-5 w-5 text-emerald-600" />
                      ) : (
                        <ArrowDownRight className="h-5 w-5 text-amber-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-slate-800">{payment.paymentNumber}</p>
                      <p className="text-sm text-slate-500">
                        {payment.studentName} • {formatDate(payment.paymentDate)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-emerald-600">
                      {formatCurrency(payment.amount)}
                    </p>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(
                        payment.status
                      )}`}
                    >
                      {payment.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 p-8 text-white shadow-2xl">
        <h2 className="text-xl font-semibold">Quick Actions</h2>
        <p className="mt-1 text-slate-400">Get things done faster</p>
        
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Link
            to="/submit-payment"
            className="group flex items-center gap-4 rounded-xl bg-white/10 p-4 backdrop-blur-sm transition-all hover:bg-white/20"
          >
            <div className="rounded-lg bg-emerald-500/20 p-3">
              <CreditCard className="h-6 w-6 text-emerald-400" />
            </div>
            <div>
              <p className="font-medium">Submit Payment</p>
              <p className="text-sm text-slate-400">Upload payment proof</p>
            </div>
            <ArrowRight className="ml-auto h-5 w-5 text-slate-400 transition-transform group-hover:translate-x-1" />
          </Link>

          <Link
            to="/bank-accounts"
            className="group flex items-center gap-4 rounded-xl bg-white/10 p-4 backdrop-blur-sm transition-all hover:bg-white/20"
          >
            <div className="rounded-lg bg-blue-500/20 p-3">
              <DollarSign className="h-6 w-6 text-blue-400" />
            </div>
            <div>
              <p className="font-medium">Bank Details</p>
              <p className="text-sm text-slate-400">View transfer info</p>
            </div>
            <ArrowRight className="ml-auto h-5 w-5 text-slate-400 transition-transform group-hover:translate-x-1" />
          </Link>

          <Link
            to="/e-payment"
            className="group flex items-center gap-4 rounded-xl bg-white/10 p-4 backdrop-blur-sm transition-all hover:bg-white/20"
          >
            <div className="rounded-lg bg-purple-500/20 p-3">
              <Wallet className="h-6 w-6 text-purple-400" />
            </div>
            <div>
              <p className="font-medium">E-Payment</p>
              <p className="text-sm text-slate-400">Pay online now</p>
            </div>
            <ArrowRight className="ml-auto h-5 w-5 text-slate-400 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
