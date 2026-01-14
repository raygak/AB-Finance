import { format, parseISO, formatDistanceToNow, isAfter, isBefore } from 'date-fns';

export const formatCurrency = (amount: number, currency: string = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
  }).format(amount);
};

export const formatDate = (dateString: string): string => {
  return format(parseISO(dateString), 'MMM d, yyyy');
};

export const formatDateTime = (dateString: string): string => {
  return format(parseISO(dateString), 'MMM d, yyyy h:mm a');
};

export const formatRelativeTime = (dateString: string): string => {
  return formatDistanceToNow(parseISO(dateString), { addSuffix: true });
};

export const isOverdue = (dueDate: string): boolean => {
  return isBefore(parseISO(dueDate), new Date());
};

export const isDueSoon = (dueDate: string, days: number = 7): boolean => {
  const due = parseISO(dueDate);
  const now = new Date();
  const futureDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  return isAfter(due, now) && isBefore(due, futureDate);
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const getStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    partial: 'bg-blue-100 text-blue-800',
    paid: 'bg-green-100 text-green-800',
    confirmed: 'bg-green-100 text-green-800',
    overdue: 'bg-red-100 text-red-800',
    cancelled: 'bg-gray-100 text-gray-800',
    rejected: 'bg-red-100 text-red-800',
    refunded: 'bg-purple-100 text-purple-800',
    submitted: 'bg-blue-100 text-blue-800',
    under_review: 'bg-orange-100 text-orange-800',
    approved: 'bg-green-100 text-green-800',
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
};

export const getCategoryIcon = (category: string): string => {
  const icons: Record<string, string> = {
    tuition: 'graduation-cap',
    books: 'book-open',
    uniform: 'shirt',
    transport: 'bus',
    meals: 'utensils',
    activities: 'trophy',
    other: 'circle',
  };
  return icons[category] || 'circle';
};
