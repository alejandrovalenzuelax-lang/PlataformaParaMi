import { expect, test } from 'vitest';
import { urlVideo } from './video';

test('limita el reproductor al origen permitido y usa segundos absolutos', () => {
  const url = new URL(urlVideo('M7lc1UVf-VE', '3:20', '9:45'));
  expect(url.origin).toBe('https://www.youtube-nocookie.com');
  expect(url.pathname).toBe('/embed/M7lc1UVf-VE');
  expect(url.searchParams.get('start')).toBe('200');
  expect(url.searchParams.get('end')).toBe('585');
  expect(() => urlVideo('../video.js', '0:00', '1:00')).toThrow();
  expect(() => urlVideo('M7lc1UVf-VE', '0:80', '1:00')).toThrow();
  expect(() => urlVideo('M7lc1UVf-VE', '1:00', '1:00')).toThrow();
});
