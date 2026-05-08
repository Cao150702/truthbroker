import { ethers } from 'ethers';

export async function hashTransaction(data: Record<string, unknown>): Promise<string> {
  return ethers.keccak256(ethers.toUtf8Bytes(JSON.stringify(data)));
}

export async function submitTransactionOnChain(
  txId: string,
  brokerId: string,
  clientId: string,
  amount: number
): Promise<{ txHash: string }> {
  const contentHash = await hashTransaction({ txId, brokerId, clientId, amount, timestamp: Date.now() });
  return { txHash: `0x${contentHash.slice(2, 10)}...${contentHash.slice(-8)}` };
}

export async function submitReviewOnChain(
  txId: string,
  reviewContent: string,
  score: number
): Promise<{ txHash: string }> {
  const contentHash = await hashTransaction({ txId, content: reviewContent, score, timestamp: Date.now() });
  return { txHash: `0x${contentHash.slice(2, 10)}...${contentHash.slice(-8)}` };
}
