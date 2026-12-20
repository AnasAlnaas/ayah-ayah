import AsyncStorage from '@react-native-async-storage/async-storage';

import { clearFits, fitKey, getFit, loadFits, setFit } from './fit-cache';

jest.mock('@react-native-async-storage/async-storage', () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

beforeEach(() => {
  jest.useFakeTimers();
  clearFits();
});

it('keys sizes by riwayah and font, so switching text never reuses a size', () => {
  setFit(fitKey('hafs', 'Amiri', '300x600@31', '2:282:0'), 24);
  expect(getFit(fitKey('qalun', 'Qaloon', '300x600@31', '2:282:0'))).toBeUndefined();
  expect(getFit(fitKey('hafs', 'Amiri', '300x600@31', '2:282:0'))).toBe(24);
});

it('saves sizes and reads them back after a restart', async () => {
  const key = fitKey('hafs', 'Amiri', '300x600@31', '1:1:0');
  setFit(key, 30);
  jest.advanceTimersByTime(2500);
  await Promise.resolve();
  expect(await AsyncStorage.getItem('ayah-ayah-fit-v1')).toContain('1:1:0');
  clearFits();
  expect(getFit(key)).toBeUndefined();
  await loadFits();
  expect(getFit(key)).toBe(30);
});
