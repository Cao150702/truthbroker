import { Navbar, BrokerCard } from '@/components/ui-components';
import { MOCK_BROKERS, MOCK_TRANSACTIONS } from '@/lib/mock-data';
import { TransactionCard } from '@/components/trust-components';
import type { BrokerCategory } from '@/types';
import { CATEGORY_LABELS } from '@/types';

export default function TransactionsPage() {
  // Collect all transactions
  const allTransactions = Object.entries(MOCK_TRANSACTIONS)
    .flatMap(([brokerId, txs]) =>
      txs.map(tx => ({ ...tx, brokerId }))
    )
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />

      <div className="pt-24 pb-16 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white mb-2">All Transactions</h1>
            <p className="text-sm text-gray-400">Recent broker transactions with mutual reviews</p>
          </div>

          <div className="space-y-3">
            {allTransactions.map(tx => (
              <TransactionCard key={tx.id} tx={tx} />
            ))}
            {allTransactions.length === 0 && (
              <div className="text-center py-12 text-gray-500">No transactions yet</div>
            )}
          </div>

          {/* Brokers List */}
          <div className="mt-12">
            <h2 className="text-lg font-semibold text-white mb-4">All Brokers</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {MOCK_BROKERS.map(broker => (
                <BrokerCard key={broker.id} broker={broker} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
