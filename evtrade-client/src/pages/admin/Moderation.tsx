import React, { useEffect, useState } from 'react';

interface Listing {
  id: number;
  title: string;
  description?: string;
  status?: 'pending' | 'approved' | 'rejected' | string;
  [k: string]: unknown;
}

export default function Moderation() {
  const [items, setItems] = useState<Listing[]>([]);
  const api = 'http://localhost:4000';

  async function fetchPending() {
    const res = await fetch(`${api}/listings?status=pending`);
    const data = (await res.json()) as Listing[];
    setItems(data ?? []);
  }

  useEffect(() => {
    fetchPending();
  }, []);

  async function approve(id: number) {
    await fetch(`${api}/listings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'approved' }),
    });
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  async function reject(id: number) {
    await fetch(`${api}/listings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'rejected' }),
    });
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Listing Moderation</h2>
      {items.length === 0 && <div>No pending listings</div>}
      <div className="space-y-4">
        {items.map((it) => (
          <div key={it.id} className="bg-white p-4 rounded shadow">
            <div className="flex justify-between">
              <div>
                <div className="font-semibold">{it.title}</div>
                <div className="text-sm text-gray-600">{it.description}</div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => approve(it.id)}
                  className="px-3 py-1 rounded bg-green-500 text-white"
                >
                  Approve
                </button>
                <button
                  onClick={() => reject(it.id)}
                  className="px-3 py-1 rounded bg-red-500 text-white"
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
