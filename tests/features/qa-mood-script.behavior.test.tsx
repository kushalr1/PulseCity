import { afterEach, describe, expect, jest, test } from '@jest/globals';
import { runQaMoodScript } from '@/features/home/application/qa-mood-script';

describe('QA mood script', () => {
  afterEach(() => { jest.useRealTimers(); });

  test('retarget fires a second mood at 400 ms (mid-fade) and rapid fires 4 moods 150 ms apart', () => {
    jest.useFakeTimers();
    const begin = jest.fn();
    runQaMoodScript('retarget', begin);
    jest.advanceTimersByTime(399);
    expect(begin.mock.calls).toEqual([['social']]);
    jest.advanceTimersByTime(1);
    expect(begin.mock.calls).toEqual([['social'], ['nature']]);

    const rapid = jest.fn();
    runQaMoodScript('rapid', rapid);
    jest.advanceTimersByTime(450);
    expect(rapid.mock.calls.map(([mood]) => mood)).toEqual(['social', 'nature', 'active', 'foodie']);
  });

  test('cancel stops pending steps', () => {
    jest.useFakeTimers();
    const begin = jest.fn();
    runQaMoodScript('rapid', begin)();
    jest.advanceTimersByTime(1000);
    expect(begin).not.toHaveBeenCalled();
  });
});
