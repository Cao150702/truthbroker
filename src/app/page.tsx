import { Navbar, BrokerCard } from '@/components/ui-components';
import { MOCK_BROKERS, MOCK_TRANSACTIONS } from '@/lib/mock-data';
import { FakeReviewAlert, MetricCard, TrustScoreCircle } from '@/components/trust-components';
import { cn, getCategoryColor, getTrustColor, ratingStars } from '@/lib/utils';
import { CATEGORY_LABELS } from '@/types';
import Link from 'next/link';

export default function HomePage() {
  const topBrokers = [...MOCK_BROKERS].sort((a, b) => b.trustScore - a.trustScore);
  const recentFakeReview = MOCK_TRANSACTIONS.b1?.[2].clientReview;

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />

      {/* Hero */}
      <section className="pt-32 pb-16 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
            Immutable · Mutual Reviews · AI Protected
          </div>
          <h1 className="text-5xl sm:text-7xl font-bold tracking-tight mb-4">
            <span className="text-white">Trust That</span>
            <br />
            <span className="gradient-text">Cannot Be Washed.</span>
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto mb-8">
            TruthBroker is an immutable trust layer for intermediaries.
            Every transaction creates mutual reviews stored on-chain.
            AI detects fake reviews. Reputation is permanent.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link href="/transactions" className="px-6 py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-xl font-medium transition-all hover:shadow-lg hover:shadow-brand-500/20">
              Browse Brokers
            </Link>
            <Link href="/review" className="px-6 py-3 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl font-medium transition-all border border-gray-700">
              Submit Review
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-8 px-4 border-y border-gray-800/50">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { label: 'Brokers Listed', value: '1,247' },
            { label: 'Transactions', value: '34,891' },
            { label: 'Fake Reviews Caught', value: '2,103' },
            { label: 'On-chain Proofs', value: '18,432' },
          ].map(stat => (
            <div key={stat.label} className="text-center">
              <div className="text-2xl sm:text-3xl font-bold text-white font-mono">{stat.value}</div>
              <div className="text-xs text-gray-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Fake Detection */}
      {recentFakeReview && (
        <section className="py-16 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center">
                <span className="text-red-400 text-sm">!</span>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white">Recent Fake Detection</h2>
                <p className="text-xs text-gray-500">AI caught this review as potentially fraudulent</p>
              </div>
            </div>
            <FakeReviewAlert
              review={recentFakeReview}
              reason="Extreme emotional language with zero substantive detail. Pattern matches competitor smear campaign."
            />
          </div>
        </section>
      )}

      {/* Top Brokers */}
      <section className="py-16 px-4 bg-surface-100/30">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-8 h-8 rounded-lg bg-brand-500/10 flex items-center justify-center">
              <span className="text-brand-400 text-sm">★</span>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">Top Brokers</h2>
              <p className="text-xs text-gray-500">Ranked by trust score</p>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {topBrokers.map(broker => (
              <BrokerCard key={broker.id} broker={broker} />
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-xl font-semibold text-white text-center mb-10">How It Works</h2>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { step: '01', title: 'Create Transaction', desc: 'Both parties agree on terms. Transaction is recorded with a unique ID.' },
              { step: '02', title: 'Mutual Review', desc: 'After completion, both sides submit within 14 days; reviews publish together or when the window expires.' },
              { step: '03', title: 'Immutable Record', desc: 'Reviews are hashed and stored on-chain. Reputation accumulates permanently.' },
            ].map(item => (
              <div key={item.step} className="bg-surface-100/50 rounded-2xl border border-gray-800/50 p-6">
                <div className="text-3xl font-bold text-brand-500/30 font-mono mb-3">{item.step}</div>
                <h3 className="text-lg font-medium text-white mb-2">{item.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 px-4 bg-surface-100/30">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-xl font-semibold text-white text-center mb-8">Categories</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
              <div
                key={key}
                className={cn(
                  'rounded-xl border p-4 text-center transition-all hover:scale-105',
                  getCategoryColor(key as keyof typeof CATEGORY_LABELS)
                )}
              >
                <div className="text-sm font-medium">{label}</div>
                <div className="text-xs opacity-70 mt-1">
                  {MOCK_BROKERS.filter(b => b.category === key).length} brokers
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-gray-800/50">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
              <span className="text-white font-bold text-xs">TB</span>
            </div>
            <span className="text-sm text-gray-400">TruthBroker</span>
          </div>
          <p className="text-xs text-gray-600">Immutable Trust Layer · Polygon · Open Source</p>
        </div>
      </footer>
    </div>
  );
}
