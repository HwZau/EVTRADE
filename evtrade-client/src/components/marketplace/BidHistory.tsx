import { useState, useEffect } from 'react';
import { Bid } from '../../utils/bidApi';
import { formatPrice } from '../../utils/format';

export default function BidHistory({ 
  listingId, 
  bids,
  onBidsChange
}: { 
  listingId: number | string; 
  bids: Bid[];
  onBidsChange?: () => void;
}) {
  if (!bids || bids.length === 0) {
    return (
      <div className="text-center text-gray-500 py-4">
        No bids yet
      </div>
    );
  }

  return (
    <div className="flow-root">
      <ul role="list" className="-mb-8">
        {bids.map((bid, bidIdx) => (
          <li key={bid.id}>
            <div className="relative pb-8">
              {bidIdx !== bids.length - 1 ? (
                <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
              ) : null}
              <div className="relative flex space-x-3">
                <div>
                  <span className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center ring-8 ring-white">
                    <span className="text-primary-600 text-sm font-medium">
                      {String(bid.bidderId)[0].toUpperCase()}
                    </span>
                  </span>
                </div>
                <div className="min-w-0 flex-1 flex justify-between space-x-4">
                  <div>
                    <p className="text-sm text-gray-500">
                      Bid placed by <span className="font-medium text-gray-900">{bid.bidderId}</span>
                    </p>
                    <p className="mt-1 text-sm font-semibold text-primary-600">
                      {formatPrice(bid.bidAmount)}
                    </p>
                  </div>
                  <div className="text-right text-sm whitespace-nowrap text-gray-500">
                    <time dateTime={bid.bidTime}>
                      {new Date(bid.bidTime).toLocaleString('vi-VN')}
                    </time>
                  </div>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
