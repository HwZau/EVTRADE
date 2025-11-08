import { Link, useLocation } from 'react-router-dom';
import { Listing } from '../../types/listing';
import auth from '../../utils/auth';
import api from '../../utils/api';
import { useEffect, useState } from 'react';

export default function CompareDetail() {
  const { state } = useLocation();
  const navState = (state as unknown) as { items?: Listing[] } | null;
  const items: Listing[] = navState?.items ?? JSON.parse(sessionStorage.getItem('compare_items') || '[]');
  const [resolvedSellers, setResolvedSellers] = useState<Record<number, { name?: string; email?: string; phone?: string }>>({});

  useEffect(() => {
    let mounted = true;
    const fetchMissing = async () => {
      const ids = items
        .map(i => i.sellerId)
        .filter((v): v is number => typeof v === 'number' && v > 0 && !items.some(it => it.seller && it.seller.id === v));
      for (const id of Array.from(new Set(ids))) {
        try {
          const u = await api.get<any>(`/user/${id}`);
          if (!mounted) return;
          setResolvedSellers(prev => ({ ...prev, [id]: { name: u.fullName ?? u.FullName ?? u.name, email: u.email ?? u.Email, phone: u.phoneNumber ?? u.PhoneNumber } }));
        } catch (err) {
          // ignore
        }
      }
    };
    if (items && items.length > 0) fetchMissing();
    return () => { mounted = false; };
  }, [items]);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold">Compare Listings</h2>
        <Link to="/listings" className="text-sm text-gray-600 hover:underline">Back to listings</Link>
      </div>

      {(!items || items.length === 0) ? (
        <div className="p-6 bg-white rounded shadow">No items selected for comparison.</div>
      ) : (
        <div className="bg-white rounded shadow p-4 overflow-auto">
          <table className="w-full text-sm table-auto">
            <thead>
              <tr>
                <th className="text-left p-2">Field</th>
                {items.map((it) => (
                  <th key={it.id} className="p-2 text-left">{it.title}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Basic Information */}
              <tr className="bg-gray-50">
                <td colSpan={items.length + 1} className="p-2 font-semibold">Basic Information</td>
              </tr>
              <tr>
                <td className="p-2 font-medium">Price</td>
                {items.map((it) => (
                  <td key={it.id} className="p-2">
                    {typeof it.price === 'number' ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(it.price) : (it.price ?? '—')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-2 font-medium">Manufacturer</td>
                {items.map((it) => (
                  <td key={it.id} className="p-2">{it.manufacturer ?? '—'}</td>
                ))}
              </tr>
              <tr>
                <td className="p-2 font-medium">Model</td>
                {items.map((it) => (
                  <td key={it.id} className="p-2">{it.model ?? '—'}</td>
                ))}
              </tr>
              <tr>
                <td className="p-2 font-medium">Model Year</td>
                {items.map((it) => (
                  <td key={it.id} className="p-2">{it.modelYear ? it.modelYear.toString() : '—'}</td>
                ))}
              </tr>
              <tr>
                <td className="p-2 font-medium">Category</td>
                {items.map((it) => (
                  <td key={it.id} className="p-2">{it.category ?? '—'}</td>
                ))}
              </tr>

              {/* Battery Information */}
              <tr className="bg-gray-50">
                <td colSpan={items.length + 1} className="p-2 font-semibold">Battery Information</td>
              </tr>
              <tr>
                <td className="p-2 font-medium">Battery Capacity</td>
                {items.map((it) => (
                  <td key={it.id} className="p-2">{it.batteryCapacityKwh ? `${it.batteryCapacityKwh} kWh` : '—'}</td>
                ))}
              </tr>
              <tr>
                <td className="p-2 font-medium">Serial Number</td>
                {items.map((it) => (
                  <td key={it.id} className="p-2">{it.batterySerialNumber ?? '—'}</td>
                ))}
              </tr>
              <tr>
                <td className="p-2 font-medium">Battery Health</td>
                {items.map((it) => (
                  <td key={it.id} className="p-2">{it.batteryHealth !== undefined && it.batteryHealth !== null ? `${it.batteryHealth}%` : '—'}</td>
                ))}
              </tr>
              <tr>
                <td className="p-2 font-medium">Charge Level</td>
                {items.map((it) => (
                  <td key={it.id} className="p-2">{it.batteryChargeLevel !== undefined && it.batteryChargeLevel !== null ? `${it.batteryChargeLevel}%` : '—'}</td>
                ))}
              </tr>
              <tr>
                <td className="p-2 font-medium">Battery Status</td>
                {items.map((it) => (
                  <td key={it.id} className="p-2">{it.batteryStatus ?? '—'}</td>
                ))}
              </tr>
              <tr>
                <td className="p-2 font-medium">Associated ID</td>
                {items.map((it) => (
                  <td key={it.id} className="p-2">{it.batteryId ?? it.vehicleId ?? '—'}</td>
                ))}
              </tr>

              {/* Vehicle Information */}
              <tr className="bg-gray-50">
                <td colSpan={items.length + 1} className="p-2 font-semibold">Vehicle Information</td>
              </tr>
              <tr>
                <td className="p-2 font-medium">Mileage</td>
                {items.map((it) => (
                  <td key={it.id} className="p-2">{it.mileageKm ? `${it.mileageKm.toLocaleString()} km` : '—'}</td>
                ))}
              </tr>
              <tr>
                <td className="p-2 font-medium">Condition</td>
                {items.map((it) => (
                  <td key={it.id} className="p-2">{it.conditionStatus ?? '—'}</td>
                ))}
              </tr>

              {/* Seller Information */}
              <tr className="bg-gray-50">
                <td colSpan={items.length + 1} className="p-2 font-semibold">Seller Information</td>
              </tr>
              <tr>
                <td className="p-2 font-medium">Seller Name</td>
                {items.map((it) => (
                  <td key={it.id} className="p-2">{it.seller?.name ?? resolvedSellers[it.sellerId ?? 0]?.name ?? auth.getUser()?.fullName ?? '—'}</td>
                ))}
              </tr>
              <tr>
                <td className="p-2 font-medium">Email</td>
                {items.map((it) => (
                  <td key={it.id} className="p-2">{it.seller?.email ?? resolvedSellers[it.sellerId ?? 0]?.email ?? auth.getUser()?.email ?? '—'}</td>
                ))}
              </tr>
              <tr>
                <td className="p-2 font-medium">Phone</td>
                {items.map((it) => (
                  <td key={it.id} className="p-2">{it.seller?.phone ?? resolvedSellers[it.sellerId ?? 0]?.phone ?? auth.getUser()?.phoneNumber ?? '—'}</td>
                ))}
              </tr>

              {/* Description */}
              <tr className="bg-gray-50">
                <td colSpan={items.length + 1} className="p-2 font-semibold">Description</td>
              </tr>
              <tr>
                <td className="p-2 font-medium">Description</td>
                {items.map((it) => (
                  <td key={it.id} className="p-2">
                    {it.description ? (
                      <div className="prose prose-sm max-w-none">
                        {it.description.split('\n').map((para, idx) => (
                          <p key={idx} className="mb-2">{para}</p>
                        ))}
                      </div>
                    ) : '—'}
                  </td>
                ))}
              </tr>

      
             
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
