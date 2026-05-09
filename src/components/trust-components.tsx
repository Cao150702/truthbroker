'use client';

import type { Broker, Review, TrustDashboard } from '@/types';
import { cn, formatCurrency, formatDate, getCategoryColor, getStatusColor, getTrustColor, getTrustBg, ratingStars } from '@/lib/utils';

// --- Trust Score Circle ---

interface TrustScoreCircleProps {
  score: number;
  size?: number;
  label?: string;
}

export function TrustScoreCircle({ score, size = 120, label }: TrustScoreCircleProps) {
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 80 ? '#34d399' : score >= 60 ? '#4ade80' : score >= 40 ? '#facc15' : '#f87171';

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#1f2937" strokeWidth="4" />
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke={color} strokeWidth="4"
          strokeDasharray={circumference} strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000"
        />
        <text
          x={size / 2} y={size / 2} textAnchor="middle" dominantBaseline="central"
          className="fill-white font-mono font-bold" style={{ fontSize: size * 0.25, transform: 'rotate(90deg)', transformOrigin: 'center' }}
        >
          {score}
        </text>
      </svg>
      {label && <span className="text-xs text-gray-500">{label}</span>}
    </div>
  );
}

// --- Fake Review Alert ---

interface FakeReviewAlertProps {
  review: Review;
  reason: string;
}

export function FakeReviewAlert({ review, reason }: FakeReviewAlertProps) {
  return (
    <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20">
          FAKE DETECTED
        </span>
        <span className="text-xs text-red-400 font-mono">
          {(review.fakeProbability * 100).toFixed(0)}% confidence
        </span>
      </div>
      <p className="text-sm text-gray-400 mb-2 line-clamp-2">{review.content}</p>
      <p className="text-xs text-gray-500 italic">AI Reason: {reason}</p>
    </div>
  );
}

// --- Review Card ---

interface ReviewCardProps {
  review: Review;
  showFakeAlert?: boolean;
  fakeReason?: string;
}

export function ReviewCard({ review, showFakeAlert, fakeReason }: ReviewCardProps) {
  const isSealed = review.visibility === 'sealed';

  return (
    <div className={cn(
      'rounded-xl border p-4',
      review.isFake
        ? 'bg-red-500/5 border-red-500/20'
        : 'bg-surface-100/30 border-gray-800/50'
    )}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-brand-500/20 flex items-center justify-center text-xs text-brand-300">
            {review.fromName.slice(2, 4)}
          </div>
          <span className="text-sm text-gray-300">{review.fromName}</span>
          {review.onchainHash && (
            <span className="text-xs px-1.5 py-0.5 rounded bg-brand-500/10 text-brand-300 border border-brand-500/20">
              On-chain
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-yellow-400 text-sm">{isSealed ? 'Sealed' : ratingStars(review.score)}</span>
          <span className={cn('text-xs font-mono', getTrustColor(review.credibility * 100))}>
            {Math.round(review.credibility * 100)}%
          </span>
        </div>
      </div>

      <p className="text-sm text-gray-400 leading-relaxed mb-2">
        {isSealed ? 'Review content will publish after both sides submit or the 14-day window expires.' : review.content}
      </p>

      {!isSealed && review.isFake && fakeReason && (
        <div className="text-xs text-red-400/70 italic mt-1">Flagged: {fakeReason}</div>
      )}

      <div className="text-xs text-gray-600 mt-2">{formatDate(review.createdAt)}</div>
    </div>
  );
}

// --- Transaction Card ---

interface TransactionCardProps {
  tx: {
    id: string;
    category: string;
    amount: number;
    currency: string;
    status: string;
    clientReview: Review | null;
    createdAt: string;
  };
}

export function TransactionCard({ tx }: TransactionCardProps) {
  return (
    <div className="bg-surface-100/30 rounded-xl border border-gray-800/50 p-4 flex items-center justify-between">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className={cn('text-xs px-2 py-0.5 rounded-full border', getCategoryColor(tx.category as Broker['category']))}>
            {tx.category}
          </span>
          <span className={cn('text-xs px-2 py-0.5 rounded-full border', getStatusColor(tx.status))}>
            {tx.status}
          </span>
        </div>
        <span className="text-sm text-white font-medium">{formatCurrency(tx.amount, tx.currency)}</span>
        <span className="text-xs text-gray-500 ml-2">{formatDate(tx.createdAt)}</span>
      </div>
      {tx.clientReview && (
        <div className="text-right">
          <span className="text-yellow-400">{tx.clientReview.visibility === 'sealed' ? 'Sealed' : ratingStars(tx.clientReview.score)}</span>
          <div className={cn('text-xs font-mono mt-0.5', getTrustColor(tx.clientReview.credibility * 100))}>
            Cred: {Math.round(tx.clientReview.credibility * 100)}%
          </div>
        </div>
      )}
    </div>
  );
}

// --- Metric Card ---

interface MetricCardProps {
  label: string;
  value: string | number;
  color?: string;
}

export function MetricCard({ label, value, color = 'text-white' }: MetricCardProps) {
  return (
    <div className="bg-surface-100/30 rounded-xl border border-gray-800/50 p-4 text-center">
      <div className={cn('text-xl font-bold font-mono', color)}>{value}</div>
      <div className="text-xs text-gray-500 mt-1">{label}</div>
    </div>
  );
}
