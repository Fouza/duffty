import { describe, it, expect } from 'vitest';
import { NEXT_ACTIONS, ORDER_STATUS, ACTION_LABEL } from './orderStatus.js';
import { money } from './format.js';

describe('order workflow', () => {
  it('every status has a label and only labelled actions', () => {
    for (const [status, next] of Object.entries(NEXT_ACTIONS)) {
      expect(ORDER_STATUS[status]).toBeTruthy();
      next.forEach((a) => expect(ACTION_LABEL[a]).toBeTruthy());
    }
  });
  it('finished orders have no actions', () => {
    expect(NEXT_ACTIONS.delivered).toEqual([]);
    expect(NEXT_ACTIONS.cancelled).toEqual([]);
  });
  it('formats euros the German way', () => { expect(money(1234.5)).toMatch(/1\.234,50\s€/); });
});
