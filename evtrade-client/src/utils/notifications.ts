import transactionApi from './transactionApi';
import { get, put } from './api';

export type NotificationItem = {
  id: string | number;
  title: string;
  body: string;
  createdAt: string;
  read?: boolean;
};

// Try to fetch server notifications; if not available, fall back to mapping recent transactions.
import { getToken } from './auth';

export async function fetchNotifications(): Promise<NotificationItem[]> {
  try {
    const token = getToken();
    if (!token) {
      // No valid token - return only local notifications
      return loadMockNotifications();
    }

    // First try server notifications
    const res = await get<NotificationItem[]>('/notifications');
    if (Array.isArray(res) && res.length > 0) {
      return res;
    }

    // If no server notifications, try local notifications
    const localNotifs = loadMockNotifications();
    if (localNotifs.length > 0) {
      return localNotifs;
    }

    // Finally try transactions as notifications
    const txs = await transactionApi.getUserTransactions();
    if (!Array.isArray(txs)) return [];
    
    return txs.map((t: any) => ({
      id: t.id ?? t.transactionId ?? `${t.listingId}-${t.createdAt}`,
      title: t.status ? `Transaction ${t.id ?? t.transactionId} - ${t.status}` : `Transaction ${t.id ?? t.transactionId}`,
      body: `Listing: ${t.listing?.title ?? t.listingId ?? '—'} | Amount: ${t.amount ?? t.offerAmount ?? '—'}`,
      createdAt: t.createdAt ?? new Date().toISOString(),
      read: false,
    }));
  } catch (e) {
    console.error('Failed to fetch notifications:', e);
    if (String(e).includes('401')) {
      // Clear invalid token
      localStorage.removeItem('auth_token');
    }
    return loadMockNotifications();
  }
}

export async function markAsRead(id: string | number) {
  // try server endpoint first
  try {
    await put(`/notifications/${id}/read`);
    return true;
  } catch (e) {
    const msg = String(e || '');
    // If unauthorized, signal caller so it can prompt login instead of silently falling back
    if (msg.includes('HTTP 401') || msg.includes('401')) {
      return false;
    }
    // fallback to local mock storage
    try {
      const key = 'mock_notifications';
      const cur = JSON.parse(localStorage.getItem(key) || '[]');
      const next = cur.map((n: any) => (String(n.id) === String(id) ? { ...n, read: true } : n));
      localStorage.setItem(key, JSON.stringify(next));
      return true;
    } catch {
      return false;
    }
  }
}

export async function markAllRead() {
  try {
    await put('/notifications/readall');
    return true;
  } catch (e) {
    const msg = String(e || '');
    if (msg.includes('HTTP 401') || msg.includes('401')) {
      return false;
    }
    try {
      const key = 'mock_notifications';
      const cur = JSON.parse(localStorage.getItem(key) || '[]');
      const next = (cur || []).map((n: any) => ({ ...n, read: true }));
      localStorage.setItem(key, JSON.stringify(next));
      return true;
    } catch {
      return false;
    }
  }
}

export function saveMockNotification(n: NotificationItem) {
  const key = 'mock_notifications';
  try {
    const cur = JSON.parse(localStorage.getItem(key) || '[]');
    cur.unshift(n);
    localStorage.setItem(key, JSON.stringify(cur.slice(0, 50)));
  } catch {
    localStorage.setItem(key, JSON.stringify([n]));
  }
}

export function loadMockNotifications(): NotificationItem[] {
  try {
    return JSON.parse(localStorage.getItem('mock_notifications') || '[]');
  } catch {
    return [];
  }
}
