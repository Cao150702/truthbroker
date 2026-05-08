import { Navbar } from '@/components/ui-components';
import { MOCK_BROKERS, MOCK_TRANSACTIONS, MOCK_TRUST_DASHBOARDS } from '@/lib/mock-data';
import { TrustScoreCircle, MetricCard, ReviewCard, TransactionCard, FakeReviewAlert } from '@/components/trust-components';
import { cn, getCategoryColor, ratingStars } from '@/lib/utils';
import { CATEGORY_LABELS } from '@/types';
import { notFound } from 'next/navigation';

interface BrokerPageProps {
  params: { id: string };
}

export default function BrokerPage({ params }: BrokerPageProps) {
  const broker = MOCK_BROKERS.find(b => b.id === params.id);
  if (!broker) notFound();

  const transactions = MOCK_TRANSACTIONS[params.id] ?? [];
  const dashboard = MOCK_TRUST_DASHBOARDS[params.id] ?? {
    overallScore: broker.trustScore,
    totalTransactions: broker.totalTransactions,
    successRate: Math.round(broker.successRate * 100),
    complaintRate: Math.round(broker.complaintRate * 100),
    avgRating: broker.avgRating,
    ratingTrend: Array(12).fill(broker.avgRating) as number[],
    categoryBreakdown: [],
    recentFakeDetections: [],
  };
  const allReviews = transactions
    .flatMap(tx => [tx.clientReview, tx.brokerReview])
    .filter((r): r is NonNullable<typeof r> => r !== null);

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />

      <div className="pt-24 pb-16 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Broker Header */}
          <div className="bg-surface-100/50 rounded-2xl border border-gray-800/50 p-8 mb-6">
            <div className="flex flex-col md:flex-row items-start gap-6">
              <TrustScoreCircle score={broker.trustScore} size={100} />
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-2xl font-bold text-white">{broker.name}</h1>
                  {broker.verifiedLevel === 'premium' && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-400/10 text-yellow-400 border border-yellow-400/20">
                      PREMIUM VERIFIED
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <span className={cn('text-xs px-2 py-0.5 rounded-full border', getCategoryColor(broker.category))}>
                    {CATEGORY_LABELS[broker.category]}
                  </span>
                  <span className="text-yellow-400 text-sm">{ratingStars(broker.avgRating)}</span>
                  <span className="text-sm text-gray-400">{broker.avgRating}/5</span>
                </div>
                <p className="text-sm text-gray-400">{broker.description}</p>
              </div>
            </div>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            <MetricCard label="Total Deals" value={broker.totalTransactions} />
            <MetricCard label="Success Rate" value={`${Math.round(broker.successRate * 100)}%`} color="text-emerald-400" />
            <MetricCard label="Complaint Rate" value={`${Math.round(broker.complaintRate * 100)}%`} color="text-red-400" />
            <MetricCard label="Avg Rating" value={broker.avgRating} color="text-yellow-400" />
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Rating Trend */}
              <div className="bg-surface-100/50 rounded-2xl border border-gray-800/50 p-5">
                  <h3 className="text-sm font-medium text-white mb-4">Rating Trend (12 months)</h3>
                  <div className="flex items-end gap-1 h-20">
                    {dashboard.ratingTrend.map((rating, i) => (
                      <div key={i} className="flex-1 flex flex-col justify-end">
                        <div
                          className={cn(
                            'rounded-t-sm',
                            i === dashboard.ratingTrend.length - 1 ? 'bg-brand-400' : 'bg-gray-700'
                          )}
                          style={{ height: `${(rating / 5) * 100}%` }}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between text-xs text-gray-600 mt-1">
                    <span>Jan</span><span>Dec</span>
                  </div>
                </div>
              </div>

              {/* Reviews */}
              <div>
                <h3 className="text-sm font-medium text-white mb-3">Reviews ({allReviews.length})</h3>
                <div className="space-y-3">
                  {allReviews.map(review => (
                    <ReviewCard key={review.id} review={review} />
                  ))}
                </div>
              </div>

              {/* Transactions */}
              <div>
                <h3 className="text-sm font-medium text-white mb-3">Recent Transactions</h3>
                <div className="space-y-2">
                  {transactions.map(tx => (
                    <TransactionCard key={tx.id} tx={tx} />
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Fake Detections */}
              {dashboard.recentFakeDetections.length > 0 && (
                <div className="bg-surface-100/50 rounded-2xl border border-gray-800/50 p-5">
                  <h3 className="text-sm font-medium text-red-400 mb-3">Fake Review Detections</h3>
                  {dashboard.recentFakeDetections.map((fd, i) => (
                    <FakeReviewAlert key={i} review={fd.review} reason={fd.reason} />
                  ))}
                </div>
              )}

              {/* Category Breakdown */}
              {dashboard.categoryBreakdown.length > 0 && (
                <div className="bg-surface-100/50 rounded-2xl border border-gray-800/50 p-5">
                  <h3 className="text-sm font-medium text-white mb-3">Category Breakdown</h3>
                  <div className="space-y-3">
                    {dashboard.categoryBreakdown.map((cat, i) => (
                      <div key={i}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-gray-400">{cat.category}</span>
                          <span className="text-gray-300">{cat.count} deals · {cat.avgRating}/5</span>
                        </div>
                        <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-brand-400 rounded-full"
                            style={{ width: `${(cat.avgRating / 5) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
