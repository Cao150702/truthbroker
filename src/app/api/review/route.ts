import { NextResponse } from 'next/server';
import { SubmitReviewSchema, getOpenAI } from '@/lib/openai';
import { ANALYZE_BROKER_REVIEW_PROMPT } from '@/lib/prompts';
import { analyzeReviewRules, mergeWithAI, calculateFakeProbability } from '@/lib/scoring';
import { submitReviewOnChain } from '@/lib/chain';
import { calculateReviewWindowEndsAt } from '@/lib/review-window';
import { MOCK_TRANSACTIONS } from '@/lib/mock-data';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = SubmitReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input', details: parsed.error.flatten() }, { status: 400 });
    }

    const {
      transactionId,
      fromId,
      toId,
      score,
      content,
    } = parsed.data;
    const transaction = Object.values(MOCK_TRANSACTIONS)
      .flat()
      .find(tx => tx.id === transactionId);

    if (!transaction) {
      return NextResponse.json(
        { error: 'Review must be bound to an existing transaction' },
        { status: 404 }
      );
    }

    if (transaction.status !== 'completed' || !transaction.completedAt) {
      return NextResponse.json(
        { error: 'Reviews can only be submitted after transaction completion' },
        { status: 409 }
      );
    }

    const participantIds = new Set([transaction.clientId, transaction.brokerId]);
    if (!participantIds.has(fromId) || !participantIds.has(toId) || fromId === toId) {
      return NextResponse.json(
        { error: 'Reviewer and recipient must be the two participants in this transaction' },
        { status: 403 }
      );
    }

    if (fromId === transaction.clientId && transaction.clientReview) {
      return NextResponse.json({ error: 'Client review already exists for this transaction' }, { status: 409 });
    }

    if (fromId === transaction.brokerId && transaction.brokerReview) {
      return NextResponse.json({ error: 'Broker review already exists for this transaction' }, { status: 409 });
    }

    const submittedAt = new Date();
    const reviewWindowEndsAt = calculateReviewWindowEndsAt(transaction.completedAt);

    if (submittedAt.getTime() > new Date(reviewWindowEndsAt).getTime()) {
      return NextResponse.json(
        { error: 'The 14-day review window has closed for this transaction' },
        { status: 409 }
      );
    }

    // Step 1: Rule-based analysis
    const rules = analyzeReviewRules(content, score);
    const ruleProb = calculateFakeProbability(rules);

    // Step 2: AI analysis
    let aiResult = { fakeProbability: ruleProb, isFake: ruleProb > 0.5, signals: [] as { type: string; detected: boolean; confidence: number }[], summary: '' };

    try {
      const openai = getOpenAI();
      const prompt = ANALYZE_BROKER_REVIEW_PROMPT
        .replace('{{REVIEW_CONTENT}}', content)
        .replace('{{SCORE}}', String(score))
        .replace('{{CATEGORY}}', 'broker');

      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are a review authenticity analyst. Respond only in valid JSON.' },
          { role: 'user', content: prompt },
        ],
        temperature: 0.3,
        response_format: { type: 'json_object' },
      });

      const raw = response.choices[0]?.message?.content;
      if (raw) {
        const data = JSON.parse(raw);
        aiResult = {
          fakeProbability: data.fakeProbability ?? ruleProb,
          isFake: data.isFake ?? false,
          signals: data.signals ?? [],
          summary: data.summary ?? '',
        };
      }
    } catch {
      // Fallback to rules-only
    }

    // Step 3: Merge
    const merged = mergeWithAI(rules, aiResult);

    // Step 4: On-chain (async, non-blocking)
    let onchainHash: string | null = null;
    try {
      const result = await submitReviewOnChain(transactionId, content, score);
      onchainHash = result.txHash;
    } catch { /* fallback */ }

    const counterpartyReviewSubmitted = fromId === transaction.clientId
      ? Boolean(transaction.brokerReview)
      : Boolean(transaction.clientReview);
    const visibility = counterpartyReviewSubmitted ? 'public' : 'sealed';
    const publishedAt = visibility === 'public' ? submittedAt.toISOString() : null;

    return NextResponse.json({
      success: true,
      review: {
        id: `rv-${Date.now()}`,
        transactionId,
        fromId,
        fromName: '0x...user',
        toId,
        toName: 'Broker',
        score,
        content,
        credibility: merged.credibility,
        isFake: merged.isFake,
        fakeProbability: merged.fakeProbability,
        visibility,
        submittedAt: submittedAt.toISOString(),
        publishedAt,
        onchainHash,
        createdAt: submittedAt.toISOString(),
      },
      publication: {
        rule: 'simultaneous-publication',
        reviewWindowDays: 14,
        reviewWindowEndsAt,
        visibleToCounterpartyBeforePublication: false,
        trigger: counterpartyReviewSubmitted ? 'both-submitted' : 'window-expiry-or-counterparty-submission',
      },
      analysis: {
        ...merged,
        ruleBased: rules,
        aiAnalysis: aiResult,
      },
    });
  } catch (error) {
    console.error('Review submission error:', error);
    return NextResponse.json({ error: 'Review submission failed' }, { status: 500 });
  }
}
