import { Listing } from '../../types/listing';
import { useState } from 'react';

export default function BuyNowModal({
  open,
  item,
  onClose,
  onConfirm,
}: {
  open: boolean;
  item?: Listing | null;
  onClose: () => void;
  onConfirm: (payload: { buyerName: string; contact: string }) => void;
}) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');

  if (!open || !item) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded shadow-lg w-11/12 max-w-md p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Buy Now — {item.title}</h3>
          <button onClick={onClose} className="text-sm text-gray-600">Close</button>
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-sm">Your name</label>
            <input className="w-full border rounded px-2 py-1" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm">Contact (phone or email)</label>
            <input className="w-full border rounded px-2 py-1" value={contact} onChange={(e) => setContact(e.target.value)} />
          </div>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={onClose} className="px-3 py-1 border rounded">Cancel</button>
          <button
            onClick={() => {
              onConfirm({ buyerName: name, contact });
              onClose();
            }}
            className="px-3 py-1 bg-primary-600 text-white rounded"
          >
            Confirm Purchase
          </button>
        </div>
      </div>
    </div>
  );
}
