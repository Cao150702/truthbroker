import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { BrokerCategory } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatAddress(address: string): string {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatCurrency(amount: number, currency: string = 'CNY'): string {
  const symbols: Record<string, string> = { CNY: '¥', USD: '$', EUR: '€' };
  return `${symbols[currency] ?? currency}${amount.toLocaleString()}`;
}

export function getTrustColor(score: number): string {
  if (score >= 80) return 'text-emerald-400';
  if (score >= 60) return 'text-green-400';
  if (score >= 40) return 'text-yellow-400';
  if (score >= 20) return 'text-orange-400';
  return 'text-red-400';
}

export function getTrustBg(score: number): string {
  if (score >= 80) return 'bg-emerald-400';
  if (score >= 60) return 'bg-green-400';
  if (score >= 40) return 'bg-yellow-400';
  if (score >= 20) return 'bg-orange-400';
  return 'bg-red-400';
}

export function getCategoryColor(category: BrokerCategory): string {
  const colors: Record<BrokerCategory, string> = {
    'real-estate': 'bg-blue-400/10 text-blue-400 border-blue-400/20',
    'study-abroad': 'bg-purple-400/10 text-purple-400 border-purple-400/20',
    'campus-agent': 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20',
    'second-hand': 'bg-yellow-400/10 text-yellow-400 border-yellow-400/20',
    'tutoring': 'bg-pink-400/10 text-pink-400 border-pink-400/20',
    'other': 'bg-gray-400/10 text-gray-400 border-gray-400/20',
  };
  return colors[category];
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'completed': return 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20';
    case 'pending': return 'bg-yellow-400/10 text-yellow-400 border-yellow-400/20';
    case 'disputed': return 'bg-red-400/10 text-red-400 border-red-400/20';
    case 'cancelled': return 'bg-gray-400/10 text-gray-400 border-gray-400/20';
    default: return 'bg-gray-400/10 text-gray-400 border-gray-400/20';
  }
}

export function ratingStars(rating: number): string {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  return '★'.repeat(full) + (half ? '☆' : '') + '☆'.repeat(5 - full - half);
}
