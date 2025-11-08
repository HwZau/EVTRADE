import { describe, it, expect } from 'vitest';
import * as auth from '../utils/auth';

// ensure a simple localStorage mock is available in the test environment
if (typeof (globalThis as any).localStorage === 'undefined') {
  const _store: Record<string, string> = {};
  (globalThis as any).localStorage = {
    getItem: (k: string) => (_store[k] ?? null),
    setItem: (k: string, v: string) => { _store[k] = String(v); },
    removeItem: (k: string) => { delete _store[k]; },
    clear: () => { Object.keys(_store).forEach(k => delete _store[k]); },
  } as any;
}

describe('auth utils', () => {
  it('getUser/getToken initial state', () => {
    // ensure functions exist and return null-ish when no storage
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    expect(auth.getToken()).toBeNull();
    expect(auth.getUser()).toBeNull();
  });
});
