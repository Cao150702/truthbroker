import OpenAI from 'openai';
import { z } from 'zod';

let _openai: OpenAI | null = null;

export function getOpenAI(): OpenAI {
  if (!_openai) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new Error('OPENAI_API_KEY is not configured');
    _openai = new OpenAI({ apiKey });
  }
  return _openai;
}

export const CreateTransactionSchema = z.object({
  brokerId: z.string().min(1),
  clientId: z.string().min(1),
  category: z.enum(['real-estate', 'study-abroad', 'campus-agent', 'second-hand', 'tutoring', 'other']),
  amount: z.number().positive(),
  currency: z.string().default('CNY'),
});

export const SubmitReviewSchema = z.object({
  transactionId: z.string().min(1),
  fromId: z.string().min(1),
  toId: z.string().min(1),
  score: z.number().min(1).max(5),
  content: z.string().min(5).max(1000),
});
