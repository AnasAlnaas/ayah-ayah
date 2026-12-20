import { khatmaProgress } from './plan';

const TOTAL = 6236;
const plan = { day0: 100, days: 30, startShare: 0 };

describe('khatmaProgress', () => {
  it('splits the Qur’an into equal daily portions', () => {
    const p = khatmaProgress(plan, 0, TOTAL, 100);
    expect(p.day).toBe(1);
    expect(p.target).toBe(Math.ceil(TOTAL / 30) - 1);
    expect(p.status).toEqual({ kind: 'on-track', left: p.target });
  });

  it('marks today done once the portion is read, and counts ayahs read ahead', () => {
    const p = khatmaProgress(plan, 250, TOTAL, 100);
    expect(p.status).toEqual({ kind: 'done-today', ahead: 250 - p.target });
  });

  it('shows how far behind a missed day leaves you', () => {
    const p = khatmaProgress(plan, 10, TOTAL, 101); // day 2, still near the start
    expect(p.status.kind).toBe('behind');
    if (p.status.kind === 'behind') expect(p.status.behind).toBe(Math.ceil(TOTAL / 30) - 11);
  });

  it('starts from the reader’s position when asked', () => {
    const mid = { ...plan, startShare: 0.5 };
    const p = khatmaProgress(mid, 3200, TOTAL, 100);
    expect(p.share).toBeGreaterThan(0);
    expect(p.target).toBe(3118 + Math.ceil(3118 / 30) - 1);
  });

  it('finishes on the last ayah, and keeps the end as the target when overdue', () => {
    expect(khatmaProgress(plan, TOTAL - 1, TOTAL, 110).status).toEqual({ kind: 'finished' });
    const late = khatmaProgress(plan, 3000, TOTAL, 140);
    expect(late.target).toBe(TOTAL - 1);
    expect(late.daysLeft).toBe(0);
  });
});
