import { get, post, put } from './api';
import type { Listing } from '../types/listing';

export type CreateTransactionDto = {
  ListingId: number;
  TransactionType: string; // "BuyNow" | "Auction"
  OfferAmount: number;
  PaymentMethod?: string;
};

export async function getUserTransactions() {
  return get<any[]>('/transaction/user');
}

export async function getTransaction(id: number | string) {
  return get<any>(`/transaction/${id}`);
}

export async function createTransaction(dto: CreateTransactionDto) {
  return post<any>('/transaction', dto);
}

export async function updateTransactionStatus(id: number | string, status: { Status: string; Note?: string }) {
  return put<any>(`/transaction/${id}/status`, status);
}

export async function addTransactionReview(id: number | string, review: { Rating: number; Comment: string }) {
  return post<any>(`/transaction/${id}/review`, review);
}

export default { getUserTransactions, getTransaction, createTransaction, updateTransactionStatus, addTransactionReview };
