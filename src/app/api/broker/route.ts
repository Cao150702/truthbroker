import { NextResponse } from 'next/server';
import { MOCK_BROKERS, MOCK_TRUST_DASHBOARDS } from '@/lib/mock-data';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json(
      { error: 'Broker ID is required' },
      { status: 400 }
    );
  }

  const broker = MOCK_BROKERS.find(b => b.id === id);
  if (!broker) {
    return NextResponse.json({ error: 'Broker not found' }, { status: 404 });
  }

  const dashboard = MOCK_TRUST_DASHBOARDS[id] ?? {
    overallScore: broker.trustScore,
    totalTransactions: broker.totalTransactions,
    successRate: Math.round(broker.successRate * 100),
    complaintRate: Math.round(broker.complaintRate * 100),
    avgRating: broker.avgRating,
    ratingTrend: Array(12).fill(broker.avgRating),
    categoryBreakdown: [],
    recentFakeDetections: [],
  };

  return NextResponse.json({ broker, dashboard });
}
