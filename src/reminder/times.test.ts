import { formatTime, reminderBody, reminderDates, stepTime } from './times';

describe('reminderDates', () => {
  const at = (h: number, m = 0) => new Date(2026, 10, 24, h, m);

  it('reminds today when the time is still ahead and the goal is not met', () => {
    const dates = reminderDates(at(9), 20, 0, false);
    expect(dates).toHaveLength(7);
    expect(dates[0]).toEqual(new Date(2026, 10, 24, 20, 0));
    expect(dates[6]).toEqual(new Date(2026, 10, 30, 20, 0));
  });

  it('starts tomorrow once today is met', () => {
    const dates = reminderDates(at(9), 20, 0, true);
    expect(dates[0]).toEqual(new Date(2026, 10, 25, 20, 0));
    expect(dates).toHaveLength(7);
  });

  it('starts tomorrow when the time has passed', () => {
    expect(reminderDates(at(20, 0), 20, 0, false)[0]).toEqual(new Date(2026, 10, 25, 20, 0));
  });

  it('crosses month ends', () => {
    expect(reminderDates(new Date(2026, 10, 30, 21), 20, 0, false)[0]).toEqual(new Date(2026, 11, 1, 20, 0));
  });
});

describe('stepTime', () => {
  it('steps by half an hour and wraps midnight', () => {
    expect(stepTime(20, 0, 1)).toEqual({ hour: 20, minute: 30 });
    expect(stepTime(23, 30, 1)).toEqual({ hour: 0, minute: 0 });
    expect(stepTime(0, 0, -1)).toEqual({ hour: 23, minute: 30 });
  });
});

describe('formatTime', () => {
  it('uses a 12-hour clock', () => {
    expect(formatTime(20, 30, 'western')).toBe('8:30 م');
    expect(formatTime(0, 0, 'western')).toBe('12:00 ص');
    expect(formatTime(12, 0, 'western')).toBe('12:00 م');
    expect(formatTime(6, 5)).toBe('٦:٠٥ ص');
  });
});

it('puts the goal in the message', () => {
  expect(reminderBody(20, new Date(2026, 10, 24), 'western')).toContain('20');
});
