'use client';

import { useState } from 'react';
import Link from 'next/link';
import { cn, formatCurrency, formatDate, getCategoryColor, getTrustColor, ratingStars } from '@/lib/utils';
import { TrustScoreCircle, MetricCard } from './trust-components';
import { MOCK_BROKERS, MOCK_TRANSACTIONS } from '@/lib/mock-data';
import type { BrokerCategory } from '@/types';
import { CATEGORY_LABELS } from '@/types';

export function Navbar() {
  const [connected, setConnected] = useState(false);
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-surface/80 backdrop-blur-xl border-b border-gray-800/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
              <span className="text-white font-bold text-sm">TB</span>
            </div>
            <span className="font-semibold text-white">TruthBroker</span>
          </Link>
          <div className="hidden md:flex items-center gap-6 text-sm text-gray-400">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <Link href="/transactions" className="hover:text-white transition-colors">Brokers</Link>
            <Link href="/review" className="hover:text-white transition-colors">Submit Review</Link>
          </div>
        </div>
        <button
          onClick={() => setConnected(!connected)}
          className={cn(
            'px-4 py-2 rounded-lg text-sm font-medium transition-all',
            connected ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-brand-600 text-white hover:bg-brand-500'
          )}
        >
          {connected ? '0x1a2B...eF12' : 'Connect Wallet'}
        </button>
      </div>
    </nav>
  );
}

export function BrokerCard({ broker }: { broker: typeof MOCK_BROKERS[0] }) {
  return (
    <Link href={`/brokers/${broker.id}`}>
      <div className="group bg-surface-100/50 rounded-2xl border border-gray-800/50 p-5 hover:border-brand-500/30 transition-all duration-300">
        <div className="flex items-start gap-4">
          <TrustScoreCircle score={broker.trustScore} size={64} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-medium text-white group-hover:text-brand-300 transition-colors truncate">{broker.name}</h3>
              {broker.verifiedLevel === 'premium' && (
                <span className="text-xs px-1.5 py-0.5 rounded bg-yellow-400/10 text-yellow-400 border border-yellow-400/20">PREMIUM</span>
              )}
            </div>
            <div className="flex items-center gap-2 mb-2">
              <span className={cn('text-xs px-2 py-0.5 rounded-full border', getCategoryColor(broker.category))}>
                {CATEGORY_LABELS[broker.category]}
              </span>
              <span className="text-yellow-400 text-xs">{ratingStars(broker.avgRating)}</span>
            </div>
            <div className="flex items-center gap-4 text-xs text-gray-500">
              <span>{broker.totalTransactions} deals</span>
              <span className={getTrustColor(broker.successRate * 100)}>{Math.round(broker.successRate * 100)}% success</span>
              <span className="text-red-400">{Math.round(broker.complaintRate * 100)}% complaints</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
