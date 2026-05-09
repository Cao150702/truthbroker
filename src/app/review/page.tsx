'use client';

import { useState } from 'react';
import { Navbar } from '@/components/ui-components';
import { MOCK_BROKERS, MOCK_TRANSACTIONS } from '@/lib/mock-data';
import { TrustScoreCircle } from '@/components/trust-components';
import { cn, getCategoryColor } from '@/lib/utils';
import { CATEGORY_LABELS } from '@/types';
import { analyzeReviewRules, calculateFakeProbability, mergeWithAI } from '@/lib/scoring';
import Link from 'next/link';

export default function ReviewPage() {
  const [brokerId, setBrokerId] = useState('');
  const [score, setScore] = useState(0);
  const [content, setContent] = useState('');
  const [role, setRole] = useState<'client' | 'broker'>('client');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    credibility: number;
    isFake: boolean;
    fakeProbability: number;
  } | null>(null);
  const [error, setError] = useState('');

  const selectedBroker = MOCK_BROKERS.find(b => b.id === brokerId);
  const brokerTransactions = selectedBroker ? (MOCK_TRANSACTIONS[selectedBroker.id] ?? []) : [];
  const selectedTransaction = brokerTransactions.find(tx =>
    tx.status === 'completed' &&
    tx.completedAt &&
    (role === 'client' ? !tx.clientReview : !tx.brokerReview)
  );

  const handleSubmit = async () => {
    if (!content.trim() || !score || !brokerId) {
      setError('Please fill in all required fields');
      return;
    }

    if (!selectedTransaction) {
      setError('No completed transaction is available for this review role');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Run rule-based analysis client-side for instant feedback
      const rules = analyzeReviewRules(content, score);
      const ruleProb = calculateFakeProbability(rules);

      // Also call API for AI analysis
      const res = await fetch('/api/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionId: selectedTransaction.id,
          fromId: role === 'client' ? selectedTransaction.clientId : selectedTransaction.brokerId,
          toId: role === 'client' ? selectedTransaction.brokerId : selectedTransaction.clientId,
          score,
          content,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setResult({
          credibility: data.review?.credibility ?? 0,
          isFake: data.review?.isFake ?? false,
          fakeProbability: data.review?.fakeProbability ?? ruleProb,
        });
      } else {
        // Fallback to rule-based only
        const merged = mergeWithAI(rules, { fakeProbability: ruleProb, isFake: ruleProb > 0.5 });
        setResult({
          credibility: merged.credibility,
          isFake: merged.isFake,
          fakeProbability: merged.fakeProbability,
        });
      }
    } catch {
      setError('Failed to submit review. Please try again.');
    }

    setLoading(false);
  };

  const handleClear = () => {
    setBrokerId('');
    setScore(0);
    setContent('');
    setResult(null);
    setError('');
  };

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />

      <div className="pt-32 pb-16 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">Submit Review</h1>
            <p className="text-gray-400">Leave an honest review for a broker. AI will analyze authenticity.</p>
          </div>

          {/* Broker Selection */}
          <div className="bg-surface-100/50 rounded-2xl border border-gray-800/50 p-6 space-y-5">
            {/* Select Broker */}
            <div>
              <label className="text-xs text-gray-400 mb-2 block">Select Broker</label>
              <div className="grid grid-cols-2 gap-2">
                {MOCK_BROKERS.map(broker => (
                  <button
                    key={broker.id}
                    onClick={() => setBrokerId(broker.id)}
                    className={cn(
                      'p-3 rounded-xl border text-left transition-all',
                      brokerId === broker.id
                        ? 'bg-brand-500/10 border-brand-500/30'
                        : 'bg-gray-900/50 border-gray-800/50 hover:border-gray-700'
                    )}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-white font-medium truncate">{broker.name}</span>
                      <span className={cn('text-xs font-mono', broker.trustScore >= 80 ? 'text-emerald-400' : 'text-yellow-400')}>
                        {broker.trustScore}
                      </span>
                    </div>
                    <span className={cn('text-xs px-1.5 py-0.5 rounded-full border', getCategoryColor(broker.category))}>
                      {CATEGORY_LABELS[broker.category]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Your Role */}
            <div>
              <label className="text-xs text-gray-400 mb-2 block">Your Role</label>
              <div className="flex gap-2">
                {(['client', 'broker'] as const).map(r => (
                  <button
                    key={r}
                    onClick={() => setRole(r)}
                    className={cn(
                      'flex-1 py-2 rounded-lg text-sm border transition-all capitalize',
                      role === r
                        ? 'bg-brand-500/20 text-brand-300 border-brand-500/30'
                        : 'bg-gray-800/50 text-gray-500 border-gray-800/50'
                    )}
                  >
                    {r === 'client' ? 'I am the Client' : 'I am the Broker'}
                  </button>
                ))}
              </div>
            </div>

            {/* Rating */}
            <div>
              <label className="text-xs text-gray-400 mb-2 block">Rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    onClick={() => setScore(star)}
                    className={cn(
                      'text-3xl transition-all hover:scale-110',
                      star <= score ? 'text-yellow-400' : 'text-gray-700'
                    )}
                  >
                    ★
                  </button>
                ))}
                {score > 0 && <span className="text-sm text-gray-400 ml-2 self-center">{score}/5</span>}
              </div>
            </div>

            {/* Content */}
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Review Content</label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Describe your experience with this broker..."
                rows={4}
                className="w-full bg-surface/50 border border-gray-800/50 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-brand-500/50 resize-none"
              />
              <div className="flex justify-between text-xs text-gray-600 mt-1">
                <span>{content.length}/1000</span>
                {content.length < 5 && <span className="text-yellow-500">Min 5 characters</span>}
              </div>
            </div>

            {/* Preview selected broker */}
            {selectedBroker && (
              <div className="bg-gray-800/30 rounded-xl p-4 flex items-center gap-4">
                <TrustScoreCircle score={selectedBroker.trustScore} size={56} />
                <div>
                  <div className="text-sm font-medium text-white">{selectedBroker.name}</div>
                  <div className="text-xs text-gray-400">{selectedBroker.totalTransactions} deals · {Math.round(selectedBroker.successRate * 100)}% success</div>
                  {selectedTransaction && (
                    <div className="text-xs text-gray-500 font-mono mt-1">
                      Transaction: {selectedTransaction.id}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-xs text-red-400">
                {error}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={handleSubmit}
                disabled={loading || !content || !score || !brokerId}
                className={cn(
                  'flex-1 py-3 rounded-xl text-sm font-medium transition-all',
                  loading || !content || !score || !brokerId
                    ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                    : 'bg-brand-600 hover:bg-brand-500 text-white'
                )}
              >
                {loading ? 'Analyzing...' : 'Submit Review'}
              </button>
              <button
                onClick={handleClear}
                className="px-4 py-3 rounded-xl text-sm text-gray-400 bg-gray-800 hover:bg-gray-700 transition-all"
              >
                Clear
              </button>
            </div>

            {/* Result */}
            {result && (
              <div className="space-y-4 animate-fade-in">
                <div className={cn(
                  'rounded-xl p-5 text-center border',
                  result.credibility >= 0.7
                    ? 'bg-emerald-500/5 border-emerald-500/20'
                    : result.credibility >= 0.4
                      ? 'bg-yellow-500/5 border-yellow-500/20'
                      : 'bg-red-500/5 border-red-500/20'
                )}>
                  <div className={cn(
                    'text-3xl font-mono font-bold',
                    result.credibility >= 0.7 ? 'text-emerald-400' : result.credibility >= 0.4 ? 'text-yellow-400' : 'text-red-400'
                  )}>
                    {Math.round(result.credibility * 100)}%
                  </div>
                  <div className="text-sm text-gray-400 mt-1">Credibility Score</div>
                  <div className="text-xs text-gray-500 mt-2">
                    {result.credibility >= 0.7
                      ? 'Your review appears authentic and will contribute to the broker\'s reputation.'
                      : result.credibility >= 0.4
                        ? 'Your review has some signals that may affect its weight in reputation scoring.'
                        : 'Your review shows strong patterns associated with fake or biased feedback.'}
                  </div>
                </div>

                {result.isFake && (
                  <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20">
                        FLAGGED
                      </span>
                      <span className="text-xs text-red-400 font-mono">
                        {Math.round(result.fakeProbability * 100)}% fake probability
                      </span>
                    </div>
                    <p className="text-xs text-gray-400">
                      This review may be flagged and excluded from reputation calculations.
                      Consider adding more specific details about your actual experience.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="mt-6 text-center">
            <Link href="/" className="text-sm text-brand-400 hover:text-brand-300">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
