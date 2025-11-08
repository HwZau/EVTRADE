import { get, post, del } from './api';
import { getToken } from './auth';

export type FavoriteListingId = number;
export type FavoriteListing = { id: number; listingId: number }; // server response shape

// localStorage key for offline/fallback favorites
const STORAGE_KEY = 'favorites';

// load from localStorage (offline/guest mode)
function loadLocal(): FavoriteListingId[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

// save to localStorage (offline/guest mode)
function saveLocal(ids: FavoriteListingId[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}

// Get favorites - try server if logged in, fall back to localStorage
export async function getFavorites(): Promise<FavoriteListingId[]> {
  if (!getToken()) return loadLocal();

  try {
    const res = await get<FavoriteListing[]>('/favorites');
    // extract listing ids from response
    const ids = (res || []).map(f => f.listingId);
    // update local storage as fallback
    saveLocal(ids);
    return ids;
  } catch (e) {
    // fall back to local storage if server fails/not ready
    return loadLocal();
  }
}

// Add favorite - try server if logged in, fall back to localStorage
export async function addFavorite(listingId: FavoriteListingId): Promise<boolean> {
  // offline/guest mode: just use localStorage
  if (!getToken()) {
    const current = loadLocal();
    if (!current.includes(listingId)) {
      saveLocal([...current, listingId]);
    }
    return true;
  }

  try {
    await post('/favorites', { listingId });
    // update local storage on success
    const current = loadLocal();
    if (!current.includes(listingId)) {
      saveLocal([...current, listingId]);
    }
    return true;
  } catch (e) {
    // fall back to local only if server fails
    const current = loadLocal();
    if (!current.includes(listingId)) {
      saveLocal([...current, listingId]);
    }
    return false;
  }
}

// Remove favorite - try server if logged in, fall back to localStorage
export async function removeFavorite(listingId: FavoriteListingId): Promise<boolean> {
  // offline/guest mode: just use localStorage
  if (!getToken()) {
    const current = loadLocal();
    saveLocal(current.filter(id => id !== listingId));
    return true;
  }

  try {
    await del(`/favorites/${listingId}`);
    // update local storage on success
    const current = loadLocal();
    saveLocal(current.filter(id => id !== listingId));
    return true;
  } catch (e) {
    // fall back to local only if server fails
    const current = loadLocal();
    saveLocal(current.filter(id => id !== listingId));
    return false;
  }
}

// Sync local favorites to server (call this after login)
export async function syncFavoritesToServer(): Promise<boolean> {
  if (!getToken()) return false;

  try {
    const local = loadLocal();
    // skip if no local favorites
    if (!local.length) return true;

    // get server favorites first
    const serverIds = await getFavorites();
    
    // find ids to add (in local but not on server)
    const toAdd = local.filter(id => !serverIds.includes(id));
    
    // add missing favorites to server
    await Promise.all(toAdd.map(id => addFavorite(id)));
    
    return true;
  } catch (e) {
    return false;
  }
}

export default {
  getFavorites,
  addFavorite,
  removeFavorite,
  syncFavoritesToServer,
};