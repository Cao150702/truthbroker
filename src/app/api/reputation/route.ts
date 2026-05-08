import { NextResponse } from 'next/server';
import { MOCK_BROKERS } from '@/lib/mock-data';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');

  if (!id) {
    // Return all brokers sorted by trust score
    const brokers = MOCK_BROKERS
      .map(b => ({
        id: b.id,
        name: b.name,
        category: b.category,
        trustScore: b.trustScore,
        avgRating: b.avgRating,
        totalTransactions: b.totalTransactions,
        successRate: b.successRate,
      }))
      .sort((a, b) => b.trustScore - a.trustScore);

    return NextResponse.json({ brokers });
  }

  const broker = MOCK_BROKERS.find(b => b.id === id);
  if (!broker) {
    return NextResponse.json({ error: 'Broker not found' }, { status: 404 });
  }

  return NextResponse.json({
    trustScore: broker.trustScore,
    totalTransactions: broker.totalTransactions,
    successRate: Math.round(broker.successRate * 100),
    complaintRate: Math.round(broker.complaintRate * 100),
    avgRating: broker.avgRating,
    verifiedLevel: broker.verifiedLevel,
  });
}
