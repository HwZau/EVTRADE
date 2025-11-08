import { Listing } from '../../types/listing';
import { useEffect, useState } from 'react';
import { formatPrice } from '../../utils/format';
import bidApi from '../../utils/bidApi';

export default function AuctionModal({
  open,
  item,
  onClose,
  onPlaceBid,
}: {
  open: boolean;
  item?: Listing | null;
  onClose: () => void;
  onPlaceBid: (payload: { bidder: string; amount: number }) => void;
}) {
  const [amount, setAmount] = useState<number | ''>('');
  const [currentHighestBid, setCurrentHighestBid] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open && item) {
      // Reset state when modal opens
      setAmount('');
      setError(null);
      setIsLoading(false);

      // Fetch current highest bid
      bidApi.getCurrentHighestBid(Number(item.id))
        .then(highestBid => {
          setCurrentHighestBid(highestBid);
          setError(null); // Clear any previous errors
        })
        .catch(() => {
          // If there's no highest bid, that's okay - just set it to null
          setCurrentHighestBid(null);
        });
    }
  }, [open, item]);

  if (!open || !item) return null;

  const handleBidSubmit = async () => {
    if (!amount || amount <= 0) {
      setError('Please enter a valid bid amount');
      return;
    }

    // Calculate minimum allowed bid
    const minBid = Math.max(
      item.price || 0,
      currentHighestBid ? currentHighestBid + 1000000 : 0 // Minimum increment of 1M VND
    );

    // Validate against minimum bid
    if (amount < minBid) {
      const reason = currentHighestBid
        ? `Must be at least ${formatPrice(currentHighestBid)} + 1,000,000₫`
        : `Must be at least ${formatPrice(minBid)}`;
      setError(`Invalid bid amount. ${reason}`);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await bidApi.placeBid({
        listingId: Number(item.id),
        bidAmount: Number(amount)
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to place bid');
      }

      onPlaceBid({ bidder: String(response.bid?.bidderId || 'current-user'), amount });
      onClose();
    } catch (err: any) {
      console.error('Bid error:', err);
      setError(
        err.message || 
        err.response?.data?.message || 
        'Failed to place bid. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-11/12 max-w-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold">Place Bid</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <span className="sr-only">Close</span>
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <h4 className="font-medium mb-2">{item.title}</h4>
            <p className="text-sm text-gray-500">
              Current Highest Bid: {currentHighestBid ? formatPrice(currentHighestBid) : 'No bids yet'}
            </p>
            <p className="text-sm text-gray-500">
              Minimum Required Bid: {formatPrice(currentHighestBid ? currentHighestBid + 1000000 : item.price || 0)}
            </p>
            <p className="text-xs text-gray-400">
              {currentHighestBid 
                ? '* Must bid at least 1,000,000₫ more than current highest bid'
                : '* First bid must be at least the listing price'
              }
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Your Bid Amount
            </label>
            <div className="mt-1 relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500 sm:text-sm">₫</span>
              </div>
              <input
                type="number"
                min="0"
                step="1000"
                className="focus:ring-primary-500 focus:border-primary-500 block w-full pl-7 pr-12 sm:text-sm border-gray-300 rounded-md"
                placeholder="0"
                value={amount === '' ? '' : String(amount)}
                onChange={(e) => {
                  const value = e.target.value;
                  setAmount(value === '' ? '' : Math.floor(Number(value)));
                  setError(null);
                }}
              />
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <span className="text-gray-500 sm:text-sm">VND</span>
              </div>
            </div>
          </div>

          {error && (
            <div className="text-red-600 text-sm bg-red-50 p-2 rounded">
              {error}
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleBidSubmit}
            disabled={isLoading || !amount || amount <= 0}
            className={`px-4 py-2 rounded-md text-sm font-medium text-white
              ${isLoading || !amount || amount <= 0
                ? 'bg-primary-400 cursor-not-allowed'
                : 'bg-primary-600 hover:bg-primary-700'
              }`}
          >
            {isLoading ? 'Placing Bid...' : 'Place Bid'}
          </button>
        </div>
      </div>
    </div>
  );
}
