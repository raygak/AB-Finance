import React, { useState, useEffect } from 'react';
import {
  Building2,
  Copy,
  CheckCircle,
  Star,
  Globe,
  Shield,
  Info,
  CreditCard,
  RefreshCw,
} from 'lucide-react';
import { getBankAccounts } from '../data/api';
import type { BankForSchoolFees } from '../types';
import { formatDateTime } from '../utils/format';

const BankAccounts: React.FC = () => {
  const [accounts, setAccounts] = useState<BankForSchoolFees[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [expandedAccount, setExpandedAccount] = useState<string | null>(null);

  useEffect(() => {
    const loadAccounts = async () => {
      try {
        const data = await getBankAccounts();
        setAccounts(data);
        // Auto-expand primary account
        const primary = data.find(a => a.isPrimary);
        if (primary) {
          setExpandedAccount(primary.id);
        }
      } finally {
        setLoading(false);
      }
    };
    loadAccounts();
  }, []);

  const copyToClipboard = async (text: string, fieldId: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedField(fieldId);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const CopyButton: React.FC<{ text: string; fieldId: string }> = ({ text, fieldId }) => (
    <button
      onClick={() => copyToClipboard(text, fieldId)}
      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
    >
      {copiedField === fieldId ? (
        <CheckCircle className="h-4 w-4 text-emerald-500" />
      ) : (
        <Copy className="h-4 w-4" />
      )}
    </button>
  );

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
          <h1 className="text-2xl font-bold text-slate-800">Bank Accounts</h1>
          <p className="mt-1 text-slate-500">School bank accounts for fee payments</p>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-2 text-sm text-indigo-700">
          <Shield className="h-4 w-4" />
          <span>Linked to ACS via external_account_id</span>
        </div>
      </div>

      {/* Info Card */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 p-6 text-white shadow-lg shadow-blue-500/30">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-white/20 p-3">
            <Info className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-semibold">Bank Transfer Instructions</h3>
            <p className="mt-1 text-blue-100 text-sm">
              When making a bank transfer, please include your <strong>Student ID</strong> and{' '}
              <strong>Invoice Number</strong> in the payment reference/memo field. This helps us
              match your payment to the correct account quickly.
            </p>
          </div>
        </div>
      </div>

      {/* Bank Accounts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {accounts.map(account => (
          <div
            key={account.id}
            className={`overflow-hidden rounded-2xl bg-white shadow-lg shadow-slate-200/50 transition-all ${
              expandedAccount === account.id ? 'ring-2 ring-indigo-500' : ''
            }`}
          >
            {/* Account Header */}
            <div
              className={`p-6 cursor-pointer ${
                account.isPrimary
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white'
                  : 'bg-gradient-to-r from-slate-700 to-slate-800 text-white'
              }`}
              onClick={() =>
                setExpandedAccount(expandedAccount === account.id ? null : account.id)
              }
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="rounded-xl bg-white/20 p-3 backdrop-blur-sm">
                    <Building2 className="h-8 w-8" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold">{account.bankName}</h3>
                      {account.isPrimary && (
                        <span className="flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-xs">
                          <Star className="h-3 w-3" /> Primary
                        </span>
                      )}
                    </div>
                    <p className="text-sm opacity-80">{account.accountName}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm opacity-80">ACS Link</p>
                  <p className="font-mono text-xs">{account.externalAccountId}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {account.paymentTypes.map(type => (
                  <span
                    key={type}
                    className="rounded-full bg-white/20 px-3 py-1 text-xs capitalize backdrop-blur-sm"
                  >
                    {type}
                  </span>
                ))}
              </div>
            </div>

            {/* Account Details */}
            <div className={`${expandedAccount === account.id ? 'block' : 'hidden'}`}>
              <div className="divide-y divide-slate-100 p-6">
                {/* Account Number */}
                <div className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm text-slate-500">Account Number</p>
                    <p className="font-mono font-medium text-slate-800">{account.accountNumber}</p>
                  </div>
                  <CopyButton text={account.accountNumber} fieldId={`${account.id}-acc`} />
                </div>

                {/* Routing Number */}
                {account.routingNumber && (
                  <div className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm text-slate-500">Routing Number</p>
                      <p className="font-mono font-medium text-slate-800">{account.routingNumber}</p>
                    </div>
                    <CopyButton text={account.routingNumber} fieldId={`${account.id}-routing`} />
                  </div>
                )}

                {/* SWIFT Code */}
                {account.swiftCode && (
                  <div className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm text-slate-500">SWIFT/BIC Code</p>
                      <p className="font-mono font-medium text-slate-800">{account.swiftCode}</p>
                    </div>
                    <CopyButton text={account.swiftCode} fieldId={`${account.id}-swift`} />
                  </div>
                )}

                {/* IBAN */}
                {account.iban && (
                  <div className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm text-slate-500">IBAN</p>
                      <p className="font-mono font-medium text-slate-800">{account.iban}</p>
                    </div>
                    <CopyButton text={account.iban} fieldId={`${account.id}-iban`} />
                  </div>
                )}

                {/* Branch */}
                <div className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm text-slate-500">Branch</p>
                    <p className="font-medium text-slate-800">{account.branch}</p>
                  </div>
                </div>

                {/* Country & Currency */}
                <div className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-slate-400" />
                    <span className="text-slate-800">{account.country}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-slate-400" />
                    <span className="font-medium text-slate-800">{account.currency}</span>
                  </div>
                </div>
              </div>

              {/* Instructions */}
              {account.instructions && (
                <div className="border-t border-slate-100 bg-amber-50 p-4">
                  <div className="flex items-start gap-2">
                    <Info className="h-5 w-5 text-amber-600 mt-0.5" />
                    <p className="text-sm text-amber-800">{account.instructions}</p>
                  </div>
                </div>
              )}

              {/* ACS Sync Info */}
              <div className="border-t border-slate-100 bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <RefreshCw className="h-3 w-3" />
                  <span>Linked to ACS: {formatDateTime(account.acsLinkedAt || account.createdAt)}</span>
                  <span className="mx-2">•</span>
                  <span>Updated: {formatDateTime(account.updatedAt)}</span>
                </div>
              </div>
            </div>

            {/* Collapsed View */}
            {expandedAccount !== account.id && (
              <div className="p-4">
                <button
                  onClick={() => setExpandedAccount(account.id)}
                  className="w-full text-center text-sm text-indigo-600 hover:text-indigo-700"
                >
                  Click to view account details
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Quick Copy Section */}
      <div className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50">
        <h2 className="text-lg font-semibold text-slate-800">Quick Copy</h2>
        <p className="mt-1 text-sm text-slate-500">
          Copy all details for the primary account in one click
        </p>

        <div className="mt-4">
          {accounts
            .filter(a => a.isPrimary)
            .map(account => (
              <div key={account.id} className="rounded-xl bg-slate-50 p-4 font-mono text-sm">
                <div className="space-y-1 text-slate-600">
                  <p>Bank: {account.bankName}</p>
                  <p>Account Name: {account.accountName}</p>
                  <p>Account Number: {account.accountNumber}</p>
                  {account.routingNumber && <p>Routing: {account.routingNumber}</p>}
                  {account.swiftCode && <p>SWIFT: {account.swiftCode}</p>}
                  <p>Branch: {account.branch}</p>
                </div>
                <button
                  onClick={() =>
                    copyToClipboard(
                      `Bank: ${account.bankName}\nAccount Name: ${account.accountName}\nAccount Number: ${account.accountNumber}${
                        account.routingNumber ? `\nRouting: ${account.routingNumber}` : ''
                      }${account.swiftCode ? `\nSWIFT: ${account.swiftCode}` : ''}\nBranch: ${
                        account.branch
                      }`,
                      'quick-copy'
                    )
                  }
                  className="mt-4 flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
                >
                  {copiedField === 'quick-copy' ? (
                    <>
                      <CheckCircle className="h-4 w-4" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copy All Details
                    </>
                  )}
                </button>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default BankAccounts;
