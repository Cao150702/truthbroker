import { NextResponse } from 'next/server';
import { CreateTransactionSchema } from '@/lib/openai';
import { submitTransactionOnChain } from '@/lib/chain';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = CreateTransactionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input', details: parsed.error.flatten() }, { status: 400 });
    }

    const { brokerId, clientId, category, amount, currency } = parsed.data;
    const transactionId = `tx-${Date.now()}`;

    let txHash = null;
    try {
      const result = await submitTransactionOnChain(transactionId, brokerId, clientId, amount);
      txHash = result.txHash;
    } catch { /* fallback */ }

    return NextResponse.json({
      success: true,
      transaction: {
        id: transactionId,
        brokerId,
        clientId,
        category,
        amount,
        currency,
        status: 'pending',
        onchainHash: txHash,
        createdAt: new Date().toISOString(),
        completedAt: null,
        reviewWindowEndsAt: null,
        reviewsPublishedAt: null,
        clientReview: null,
        brokerReview: null,
      },
    });
  } catch (error) {
    console.error('Transaction creation error:', error);
    return NextResponse.json({ error: 'Transaction creation failed' }, { status: 500 });
  }
}
