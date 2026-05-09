export interface Broker {
  id: string;
  walletAddress: string;
  name: string;
  category: BrokerCategory;
  avatar: string;
  description: string;
  totalTransactions: number;
  successRate: number;
  complaintRate: number;
  avgRating: number;
  trustScore: number;
  verifiedLevel: 'basic' | 'verified' | 'premium';
  joinedAt: string;
  recentReviews: Review[];
}

export interface Transaction {
  id: string;
  brokerId: string;
  brokerName: string;
  clientId: string;
  clientName: string;
  category: BrokerCategory;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'disputed' | 'cancelled';
  clientReview: Review | null;
  brokerReview: Review | null;
  createdAt: string;
  completedAt: string | null;
  reviewWindowEndsAt: string | null;
  reviewsPublishedAt: string | null;
  onchainHash: string | null;
}

export type ReviewVisibility = 'sealed' | 'public';

export interface Review {
  id: string;
  transactionId: string;
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  score: number; // 1-5
  content: string;
  credibility: number; // 0-1
  isFake: boolean;
  fakeProbability: number;
  visibility: ReviewVisibility;
  submittedAt: string;
  publishedAt: string | null;
  onchainHash: string | null;
  createdAt: string;
}

export interface TrustDashboard {
  overallScore: number;
  totalTransactions: number;
  successRate: number;
  complaintRate: number;
  avgRating: number;
  ratingTrend: number[];
  categoryBreakdown: { category: string; count: number; avgRating: number }[];
  recentFakeDetections: { review: Review; reason: string }[];
}

export interface AIReviewAnalysis {
  fakeProbability: number;
  isFake: boolean;
  signals: {
    type: string;
    detected: boolean;
    confidence: number;
  }[];
  summary: string;
}

export type BrokerCategory = 'real-estate' | 'study-abroad' | 'campus-agent' | 'second-hand' | 'tutoring' | 'other';

export const CATEGORY_LABELS: Record<BrokerCategory, string> = {
  'real-estate': 'Real Estate',
  'study-abroad': 'Study Abroad',
  'campus-agent': 'Campus Agent',
  'second-hand': 'Second-hand',
  'tutoring': 'Tutoring',
  'other': 'Other',
};
