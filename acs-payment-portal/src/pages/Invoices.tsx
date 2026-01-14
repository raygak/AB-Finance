import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Search,
  Filter,
  Calendar,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  Clock,
  Download,
} from 'lucide-react';
import { getInvoices } from '../data/api';
import type { ACSInvoice } from '../types';
import { formatCurrency, formatDate, getStatusColor, isOverdue, isDueSoon } from '../utils/format';

const Invoices: React.FC = () => {
  const [invoices, setInvoices] = useState<ACSInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [studentFilter, setStudentFilter] = useState<string>('all');

  useEffect(() => {
    const loadInvoices = async () => {
      try {
        const data = await getInvoices('parent-001');
        setInvoices(data);
      } finally {
        setLoading(false);
      }
    };
    loadInvoices();
  }, []);

  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch =
      invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.studentName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter;
    const matchesStudent = studentFilter === 'all' || invoice.studentId === studentFilter;
    
    return matchesSearch && matchesStatus && matchesStudent;
  });

  const students = [...new Set(invoices.map(inv => inv.studentId))].map(id => ({
    id,
    name: invoices.find(inv => inv.studentId === id)?.studentName || '',
  }));

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle className="h-5 w-5 text-emerald-500" />;
      case 'overdue':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      case 'pending':
      case 'partial':
        return <Clock className="h-5 w-5 text-amber-500" />;
      default:
        return <FileText className="h-5 w-5 text-slate-400" />;
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Invoices</h1>
          <p className="mt-1 text-slate-500">View all invoices synced from ACS</p>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-2 text-sm text-indigo-700">
          <div className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
          <span>Read-only • Synced from ACS</span>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-white p-4 shadow-lg shadow-slate-200/50">
        <div className="flex flex-col gap-4 lg:flex-row">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search invoices..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-slate-400" />
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="partial">Partial</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {/* Student Filter */}
          <select
            value={studentFilter}
            onChange={e => setStudentFilter(e.target.value)}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="all">All Students</option>
            {students.map(student => (
              <option key={student.id} value={student.id}>
                {student.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Invoice List */}
      <div className="space-y-4">
        {filteredInvoices.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl bg-white py-16 shadow-lg shadow-slate-200/50">
            <div className="rounded-full bg-slate-100 p-4">
              <FileText className="h-8 w-8 text-slate-400" />
            </div>
            <p className="mt-4 font-medium text-slate-800">No invoices found</p>
            <p className="text-sm text-slate-500">Try adjusting your filters</p>
          </div>
        ) : (
          filteredInvoices.map(invoice => (
            <Link
              key={invoice.id}
              to={`/invoices/${invoice.id}`}
              className="group block overflow-hidden rounded-2xl bg-white shadow-lg shadow-slate-200/50 transition-all hover:shadow-xl hover:-translate-y-0.5"
            >
              <div className="flex flex-col lg:flex-row lg:items-center">
                {/* Status indicator */}
                <div
                  className={`hidden lg:block w-1.5 self-stretch ${
                    invoice.status === 'paid'
                      ? 'bg-emerald-500'
                      : invoice.status === 'overdue'
                      ? 'bg-red-500'
                      : invoice.status === 'partial'
                      ? 'bg-blue-500'
                      : 'bg-amber-500'
                  }`}
                />

                <div className="flex flex-1 flex-col gap-4 p-6 lg:flex-row lg:items-center">
                  {/* Main info */}
                  <div className="flex items-center gap-4 flex-1">
                    <div
                      className={`rounded-xl p-3 ${
                        isOverdue(invoice.dueDate)
                          ? 'bg-red-100'
                          : isDueSoon(invoice.dueDate) && invoice.status !== 'paid'
                          ? 'bg-amber-100'
                          : invoice.status === 'paid'
                          ? 'bg-emerald-100'
                          : 'bg-slate-100'
                      }`}
                    >
                      {getStatusIcon(invoice.status)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-slate-800">{invoice.invoiceNumber}</h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(
                            invoice.status
                          )}`}
                        >
                          {invoice.status}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-slate-500">{invoice.description}</p>
                    </div>
                  </div>

                  {/* Student & Date */}
                  <div className="flex flex-wrap items-center gap-4 lg:gap-8">
                    <div className="text-sm">
                      <p className="text-slate-400">Student</p>
                      <p className="font-medium text-slate-700">{invoice.studentName}</p>
                    </div>
                    <div className="text-sm">
                      <p className="text-slate-400">Due Date</p>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4 text-slate-400" />
                        <p
                          className={`font-medium ${
                            isOverdue(invoice.dueDate) && invoice.status !== 'paid'
                              ? 'text-red-600'
                              : isDueSoon(invoice.dueDate) && invoice.status !== 'paid'
                              ? 'text-amber-600'
                              : 'text-slate-700'
                          }`}
                        >
                          {formatDate(invoice.dueDate)}
                        </p>
                      </div>
                    </div>
                    <div className="text-sm">
                      <p className="text-slate-400">Amount</p>
                      <p className="text-lg font-bold text-slate-800">
                        {formatCurrency(invoice.totalAmount)}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 lg:ml-4">
                    <button
                      className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                      onClick={e => {
                        e.preventDefault();
                        // Download functionality
                      }}
                    >
                      <Download className="h-5 w-5" />
                    </button>
                    <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600 group-hover:bg-indigo-100">
                      <ChevronRight className="h-5 w-5" />
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-4">
        {[
          {
            label: 'Total Invoices',
            value: invoices.length,
            color: 'bg-slate-100 text-slate-600',
          },
          {
            label: 'Pending',
            value: invoices.filter(i => i.status === 'pending' || i.status === 'partial').length,
            color: 'bg-amber-100 text-amber-600',
          },
          {
            label: 'Paid',
            value: invoices.filter(i => i.status === 'paid').length,
            color: 'bg-emerald-100 text-emerald-600',
          },
          {
            label: 'Overdue',
            value: invoices.filter(i => i.status === 'overdue').length,
            color: 'bg-red-100 text-red-600',
          },
        ].map((stat, index) => (
          <div
            key={index}
            className={`rounded-xl ${stat.color} p-4 text-center`}
          >
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-sm">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Invoices;
