import api from './api';
import { getToken } from './auth';

export interface PlaceBidRequest {
  listingId: number;
  bidAmount: number;
}

export interface Bid {
  id: number;
  listingId: number;
  bidderId: number;
  bidAmount: number;
  bidTime: string;
  status: 'Pending' | 'Accepted' | 'Rejected';
}

export interface BidResponse {
  success: boolean;
  message?: string;
  bid?: Bid;
}

const getAuthHeader = () => ({
  headers: {
    'Authorization': `Bearer ${getToken()}`
  }
});

const bidApi = {
  async placeBid(request: PlaceBidRequest): Promise<BidResponse> {
    try {
      // Ensure the amount is a valid number with 2 decimal places
      const amount = Number(parseFloat(String(request.bidAmount)).toFixed(2));
      if (isNaN(amount) || amount <= 0) {
        throw new Error('Invalid bid amount');
      }

      const response = await api.post<Bid>(`/transaction/bid/${Number(request.listingId)}`, {
        Amount: amount
      });

      return {
        success: true,
        bid: response
      };
    } catch (error: any) {
      console.warn('Bid placement failed:', error);
      const errorMessage = error.response?.data?.message || 
                         error.message || 
                         'Failed to place bid. Please try again.';
      return {
        success: false,
        message: errorMessage
      };
    }
  },

  async getBidsForListing(listingId: number | string): Promise<Bid[]> {
    try {
      const response = await api.get<Bid[]>(`/transaction/listing/${Number(listingId)}/bids`);
      return response;
    } catch (error) {
      // Treat 404 as "no bids" (or listing not found) so callers can handle empty lists
      const status = (error as any)?.response?.status;
      if (status === 404 || (error as any)?.message?.includes('404')) {
        return [];
      }
      console.error('Error fetching bids:', error);
      throw new Error('Failed to fetch bids');
    }
  },

  async getCurrentHighestBid(listingId: number | string): Promise<number | null> {
    try {
      // Prefer fetching the list of bids and calculating the highest client-side.
      // This avoids relying on a separate endpoint that may return 404 and clutter the browser console.
      const bids = await bidApi.getBidsForListing(listingId);
      if (!bids || bids.length === 0) return null;
      const highest = bids.reduce((max, b) => (b.bidAmount > max ? b.bidAmount : max), bids[0].bidAmount);
      return highest;
    } catch (error: any) {
      // If anything unexpected happens, fail gracefully and return null.
      console.warn('Error fetching highest bid:', error);
      return null;
    }
  }
};

export default bidApi;
