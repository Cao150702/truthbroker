import type { Review, ReviewVisibility, Transaction } from '@/types';

export const REVIEW_WINDOW_DAYS = 14;

const DAY_MS = 24 * 60 * 60 * 1000;

export function calculateReviewWindowEndsAt(completedAt: string): string {
  return new Date(new Date(completedAt).getTime() + REVIEW_WINDOW_DAYS * DAY_MS).toISOString();
}

export function shouldPublishReviews(
  transaction: Pick<Transaction, 'clientReview' | 'brokerReview' | 'reviewWindowEndsAt'>,
  now = new Date()
): boolean {
  const bothSubmitted = Boolean(transaction.clientReview && transaction.brokerReview);
  const windowExpired = transaction.reviewWindowEndsAt
    ? now.getTime() >= new Date(transaction.reviewWindowEndsAt).getTime()
    : false;

  return bothSubmitted || windowExpired;
}

export function getReviewVisibility(
  transaction: Pick<Transaction, 'clientReview' | 'brokerReview' | 'reviewWindowEndsAt'>,
  now = new Date()
): ReviewVisibility {
  return shouldPublishReviews(transaction, now) ? 'public' : 'sealed';
}

export function applySimultaneousPublication(
  transaction: Transaction,
  now = new Date()
): Transaction {
  const visibility = getReviewVisibility(transaction, now);
  const publishedAt = visibility === 'public'
    ? transaction.reviewsPublishedAt ?? now.toISOString()
    : null;

  const publishReview = (review: Review | null): Review | null => {
    if (!review) return null;
    return {
      ...review,
      visibility,
      publishedAt,
    };
  };

  return {
    ...transaction,
    reviewsPublishedAt: publishedAt,
    clientReview: publishReview(transaction.clientReview),
    brokerReview: publishReview(transaction.brokerReview),
  };
}

export function canSubmitReview(
  transaction: Pick<Transaction, 'completedAt' | 'reviewWindowEndsAt'>,
  now = new Date()
): boolean {
  if (!transaction.completedAt || !transaction.reviewWindowEndsAt) return false;
  return now.getTime() <= new Date(transaction.reviewWindowEndsAt).getTime();
}
