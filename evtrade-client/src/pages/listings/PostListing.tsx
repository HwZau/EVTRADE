import { useState } from 'react';
import { ImageUploader } from '../../components/form';
import listingApi from '../../utils/listingApi';

type FormState = {
  title: string;
  description: string;
  brand: string;
  model: string;
  year?: number;
  batteryCapacity?: number;
  batteryHealthPercent?: number;
  price?: number;
  images: string[];
};

export default function PostListing() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormState>({
    title: '',
    description: '',
    brand: '',
    model: '',
    year: undefined,
    batteryCapacity: undefined,
    batteryHealthPercent: undefined,
    price: undefined,
    images: [],
  });
  const [submitting, setSubmitting] = useState(false);

  function next() {
    setStep((s) => Math.min(5, s + 1));
  }
  function prev() {
    setStep((s) => Math.max(1, s - 1));
  }

  async function submit() {
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        status: 'pending',
        createdAt: new Date().toISOString(),
        sellerId: 1,
      };

  // send to backend via listingApi
  const result = await listingApi.createListing(payload as any);
  const createdId = (result as any)?.Data?.Id ?? (result as any)?.Data?.id ?? null;
  if ((result as any)?.Success === false) throw new Error((result as any)?.Message || 'Failed');
  alert('Listing submitted (pending approval). ID=' + String(createdId));
    } catch (err) {
      console.error(err);
      alert('Submit failed: ' + (err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Post a Listing</h2>

      <div className="mb-4">
        <div className="flex items-center gap-4">
          <div
            className={`px-3 py-1 rounded ${step === 1 ? 'bg-primary-500 text-white' : 'bg-gray-100'}`}
          >
            1
          </div>
          <div
            className={`px-3 py-1 rounded ${step === 2 ? 'bg-primary-500 text-white' : 'bg-gray-100'}`}
          >
            2
          </div>
          <div
            className={`px-3 py-1 rounded ${step === 3 ? 'bg-primary-500 text-white' : 'bg-gray-100'}`}
          >
            3
          </div>
          <div
            className={`px-3 py-1 rounded ${step === 4 ? 'bg-primary-500 text-white' : 'bg-gray-100'}`}
          >
            4
          </div>
          <div
            className={`px-3 py-1 rounded ${step === 5 ? 'bg-primary-500 text-white' : 'bg-gray-100'}`}
          >
            5
          </div>
        </div>
      </div>

      {step === 1 && (
        <section className="bg-white p-4 rounded shadow mb-4">
          <label className="block mb-2">
            <div className="text-sm">Title</div>
            <input
              className="w-full border p-2 rounded"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </label>
          <label className="block mb-2">
            <div className="text-sm">Description</div>
            <textarea
              className="w-full border p-2 rounded"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </label>
        </section>
      )}

      {step === 2 && (
        <section className="bg-white p-4 rounded shadow mb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <label>
            <div className="text-sm">Brand</div>
            <input
              className="w-full border p-2 rounded"
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
            />
          </label>
          <label>
            <div className="text-sm">Model</div>
            <input
              className="w-full border p-2 rounded"
              value={form.model}
              onChange={(e) => setForm({ ...form, model: e.target.value })}
            />
          </label>
          <label>
            <div className="text-sm">Year</div>
            <input
              type="number"
              className="w-full border p-2 rounded"
              value={form.year || ''}
              onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
            />
          </label>
          <label>
            <div className="text-sm">Battery capacity (kWh)</div>
            <input
              type="number"
              className="w-full border p-2 rounded"
              value={form.batteryCapacity || ''}
              onChange={(e) => setForm({ ...form, batteryCapacity: Number(e.target.value) })}
            />
          </label>
          <label>
            <div className="text-sm">Battery health (%)</div>
            <input
              type="number"
              className="w-full border p-2 rounded"
              value={form.batteryHealthPercent || ''}
              onChange={(e) => setForm({ ...form, batteryHealthPercent: Number(e.target.value) })}
            />
          </label>
        </section>
      )}

      {step === 3 && (
        <section className="bg-white p-4 rounded shadow mb-4">
          <div className="mb-2 text-sm">Upload images (drag & drop or click)</div>
          <ImageUploader
            images={form.images}
            onChange={(imgs) => setForm({ ...form, images: imgs })}
          />
        </section>
      )}

      {step === 4 && (
        <section className="bg-white p-4 rounded shadow mb-4">
          <label>
            <div className="text-sm">Price (VND)</div>
            <input
              type="number"
              className="w-full border p-2 rounded"
              value={form.price || ''}
              onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
            />
          </label>
          <div className="mt-3 text-sm text-gray-600">
            Click the Get AI suggestion button to request a suggested price (mock).
          </div>
          <button
            className="mt-3 inline-block bg-gray-100 px-3 py-2 rounded"
            onClick={() => {
              const suggested = (form.price || 10000000) * 0.98;
              setForm({ ...form, price: Math.round(suggested) });
              alert('AI suggested price: ' + Math.round(suggested));
            }}
          >
            Get AI suggestion
          </button>
        </section>
      )}

      {step === 5 && (
        <section className="bg-white p-4 rounded shadow mb-4">
          <h3 className="font-semibold mb-2">Review</h3>
          <div className="text-sm text-gray-700 mb-2">Title: {form.title}</div>
          <div className="text-sm text-gray-700 mb-2">Price: {form.price}</div>
          <div className="text-sm text-gray-700 mb-2">Images: {form.images.length}</div>
        </section>
      )}

      <div className="flex gap-2">
        {step > 1 && (
          <button className="px-3 py-1 rounded border" onClick={prev}>
            Back
          </button>
        )}
        {step < 5 && (
          <button className="px-3 py-1 rounded bg-primary-500 text-white" onClick={next}>
            Next
          </button>
        )}
        {step === 5 && (
          <button
            className="px-3 py-1 rounded bg-primary-700 text-white"
            onClick={submit}
            disabled={submitting}
          >
            {submitting ? 'Submitting...' : 'Submit listing'}
          </button>
        )}
      </div>
    </div>
  );
}
