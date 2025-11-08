import { describe, it, expect } from 'vitest';
import * as txApi from '../utils/transactionApi';

describe('transactionApi', () => {
  it('createTransaction should be a function', () => {
    expect(typeof txApi.createTransaction).toBe('function');
  });
});
