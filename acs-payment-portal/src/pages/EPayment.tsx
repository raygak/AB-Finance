import React, { useState, useEffect } from 'react';
import {
  Wallet,
  ExternalLink,
  CreditCard,
  Globe,
  Send,
  CheckCircle,
  DollarSign,
  MapPin,
  LogIn,
  FileText,
  Smartphone,
  UserPlus,
  Save,
  Info,
  Mail,
  Phone,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  AlertCircle,
} from 'lucide-react';
import { getEPaymentConfigs } from '../data/api';
import type { EPaymentConfig } from '../types';
import { formatCurrency, formatDateTime } from '../utils/format';

const stepIcons: Record<string, React.FC<{ className?: string }>> = {
  'log-in': LogIn,
  'file-text': FileText,
  'credit-card': CreditCard,
  'check-circle': CheckCircle,
  globe: Globe,
  'dollar-sign': DollarSign,
  'map-pin': MapPin,
  send: Send,
  smartphone: Smartphone,
  'user-plus': UserPlus,
  save: Save,
};

const EPayment: React.FC = () => {
  const [configs, setConfigs] = useState<EPaymentConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedConfig, setExpandedConfig] = useState<string | null>(null);

  useEffect(() => {
    const loadConfigs = async () => {
      try {
        const data = await getEPaymentConfigs();
        setConfigs(data);
        // Auto-expand first config
        if (data.length > 0) {
          setExpandedConfig(data[0].id);
        }
      } finally {
        setLoading(false);
      }
    };
    loadConfigs();
  }, []);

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
          <h1 className="text-2xl font-bold text-slate-800">E-Payment Options</h1>
          <p className="mt-1 text-slate-500">Online payment methods configured by the school</p>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-2 text-sm text-indigo-700">
          <RefreshCw className="h-4 w-4" />
          <span>Synced from ACS configs</span>
        </div>
      </div>

      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-700 p-8 text-white shadow-2xl shadow-indigo-500/30">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-48 w-48 rounded-full bg-purple-500/30 blur-2xl" />
        
        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-white/20 p-4 backdrop-blur-sm">
              <Wallet className="h-10 w-10" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Pay Online Securely</h2>
              <p className="text-indigo-200">Choose your preferred payment method below</p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-white/10 p-4 backdrop-blur-sm">
              <CreditCard className="h-6 w-6 text-indigo-200" />
              <p className="mt-2 font-medium">Credit/Debit Cards</p>
              <p className="text-sm text-indigo-200">Visa, Mastercard, Amex</p>
            </div>
            <div className="rounded-xl bg-white/10 p-4 backdrop-blur-sm">
              <Globe className="h-6 w-6 text-indigo-200" />
              <p className="mt-2 font-medium">International Transfers</p>
              <p className="text-sm text-indigo-200">Best rates available</p>
            </div>
            <div className="rounded-xl bg-white/10 p-4 backdrop-blur-sm">
              <Send className="h-6 w-6 text-indigo-200" />
              <p className="mt-2 font-medium">Instant Payments</p>
              <p className="text-sm text-indigo-200">Zelle, bank apps</p>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Options */}
      <div className="space-y-6">
        {configs.map((config, index) => {
          const isExpanded = expandedConfig === config.id;
          
          return (
            <div
              key={config.id}
              className={`overflow-hidden rounded-2xl bg-white shadow-lg shadow-slate-200/50 transition-all ${
                isExpanded ? 'ring-2 ring-indigo-500' : ''
              }`}
            >
              {/* Provider Header */}
              <div
                className="cursor-pointer p-6"
                onClick={() => setExpandedConfig(isExpanded ? null : config.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-16 w-16 items-center justify-center rounded-2xl ${
                        index === 0
                          ? 'bg-gradient-to-br from-emerald-500 to-teal-600'
                          : index === 1
                          ? 'bg-gradient-to-br from-blue-500 to-indigo-600'
                          : 'bg-gradient-to-br from-purple-500 to-pink-600'
                      } text-white shadow-lg`}
                    >
                      <Wallet className="h-8 w-8" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-xl font-bold text-slate-800">{config.displayName}</h3>
                        {index === 0 && (
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                            Recommended
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-500">Provider: {config.provider}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="hidden sm:flex flex-wrap gap-1 justify-end">
                      {config.supportedCurrencies.slice(0, 4).map(currency => (
                        <span
                          key={currency}
                          className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"
                        >
                          {currency}
                        </span>
                      ))}
                      {config.supportedCurrencies.length > 4 && (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                          +{config.supportedCurrencies.length - 4}
                        </span>
                      )}
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="h-6 w-6 text-slate-400" />
                    ) : (
                      <ChevronDown className="h-6 w-6 text-slate-400" />
                    )}
                  </div>
                </div>

                {/* Quick features */}
                <div className="mt-4 flex flex-wrap gap-3">
                  {config.instructions.map((instruction, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 rounded-full bg-slate-50 px-3 py-1.5"
                    >
                      <CheckCircle className="h-4 w-4 text-emerald-500" />
                      <span className="text-sm text-slate-600">{instruction}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Expanded Content */}
              {isExpanded && (
                <div className="border-t border-slate-100">
                  {/* Steps */}
                  <div className="p-6">
                    <h4 className="font-semibold text-slate-800">How to Pay</h4>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      {config.steps.map(step => {
                        const StepIcon = stepIcons[step.icon || 'check-circle'] || CheckCircle;
                        return (
                          <div
                            key={step.stepNumber}
                            className="relative rounded-xl border border-slate-100 bg-slate-50/50 p-4"
                          >
                            <div className="absolute -top-3 left-4 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                              {step.stepNumber}
                            </div>
                            <div className="mt-2">
                              <div className="flex items-center gap-2">
                                <StepIcon className="h-5 w-5 text-indigo-600" />
                                <h5 className="font-medium text-slate-800">{step.title}</h5>
                              </div>
                              <p className="mt-2 text-sm text-slate-600">{step.description}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Fees & Limits */}
                  <div className="border-t border-slate-100 bg-slate-50/50 p-6">
                    <div className="grid gap-6 sm:grid-cols-3">
                      {/* Fees */}
                      {config.fees && (
                        <div>
                          <h4 className="flex items-center gap-2 font-semibold text-slate-800">
                            <DollarSign className="h-4 w-4 text-slate-400" />
                            Transaction Fees
                          </h4>
                          <div className="mt-2 rounded-lg bg-white p-3">
                            {config.fees.type === 'percentage' && (
                              <p className="text-slate-600">
                                <span className="text-lg font-bold text-slate-800">
                                  {config.fees.percentage}%
                                </span>{' '}
                                of transaction
                              </p>
                            )}
                            {config.fees.type === 'fixed' && (
                              <p className="text-slate-600">
                                <span className="text-lg font-bold text-slate-800">
                                  {formatCurrency(config.fees.fixedAmount || 0, config.fees.currency)}
                                </span>{' '}
                                flat fee
                              </p>
                            )}
                            {config.fees.type === 'both' && (
                              <p className="text-slate-600">
                                <span className="font-bold text-slate-800">
                                  {formatCurrency(config.fees.fixedAmount || 0, config.fees.currency)}
                                </span>{' '}
                                +{' '}
                                <span className="font-bold text-slate-800">
                                  {config.fees.percentage}%
                                </span>
                              </p>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Limits */}
                      <div>
                        <h4 className="flex items-center gap-2 font-semibold text-slate-800">
                          <AlertCircle className="h-4 w-4 text-slate-400" />
                          Payment Limits
                        </h4>
                        <div className="mt-2 rounded-lg bg-white p-3">
                          {config.minAmount && (
                            <p className="text-sm text-slate-600">
                              Min: <span className="font-medium">{formatCurrency(config.minAmount)}</span>
                            </p>
                          )}
                          {config.maxAmount && (
                            <p className="text-sm text-slate-600">
                              Max: <span className="font-medium">{formatCurrency(config.maxAmount)}</span>
                            </p>
                          )}
                          {!config.minAmount && !config.maxAmount && (
                            <p className="text-sm text-slate-600">No limits</p>
                          )}
                        </div>
                      </div>

                      {/* Contact */}
                      <div>
                        <h4 className="flex items-center gap-2 font-semibold text-slate-800">
                          <Info className="h-4 w-4 text-slate-400" />
                          Support Contact
                        </h4>
                        <div className="mt-2 space-y-2">
                          {config.contactInfo.email && (
                            <a
                              href={`mailto:${config.contactInfo.email}`}
                              className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700"
                            >
                              <Mail className="h-4 w-4" />
                              {config.contactInfo.email}
                            </a>
                          )}
                          {config.contactInfo.phone && (
                            <a
                              href={`tel:${config.contactInfo.phone}`}
                              className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700"
                            >
                              <Phone className="h-4 w-4" />
                              {config.contactInfo.phone}
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* CTA */}
                  <div className="border-t border-slate-100 p-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="text-sm text-slate-500">
                        <div className="flex items-center gap-2">
                          <RefreshCw className="h-3 w-3" />
                          <span>ACS Config: {config.acsConfigId}</span>
                          <span className="mx-2">•</span>
                          <span>Synced: {formatDateTime(config.syncedAt)}</span>
                        </div>
                      </div>
                      {config.contactInfo.website && (
                        <a
                          href={config.contactInfo.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 font-medium text-white shadow-lg shadow-indigo-500/30 transition-all hover:from-indigo-700 hover:to-purple-700"
                        >
                          Pay Now
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Help Section */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 p-8 text-white">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="text-xl font-semibold">Need Help with Payments?</h3>
            <p className="mt-2 text-slate-400">
              Our finance team is here to help you with any payment-related questions.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <a
              href="mailto:finance@greenwoodacademy.edu"
              className="flex items-center gap-2 rounded-xl bg-white/10 px-6 py-3 backdrop-blur-sm hover:bg-white/20"
            >
              <Mail className="h-5 w-5" />
              Email Finance
            </a>
            <a
              href="tel:+15552345678"
              className="flex items-center gap-2 rounded-xl bg-white/10 px-6 py-3 backdrop-blur-sm hover:bg-white/20"
            >
              <Phone className="h-5 w-5" />
              Call Us
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EPayment;
