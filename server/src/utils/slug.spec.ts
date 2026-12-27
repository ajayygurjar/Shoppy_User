import { toSlug } from './slug.js';

describe('toSlug', () => {
  it('makes small letters and dashes', () => {
    expect(toSlug('Smart Watch')).toBe('smart-watch');
  });

  it('removes spaces around the text', () => {
    expect(toSlug('  Smart Watch ')).toBe('smart-watch');
  });

  it('turns symbols into one dash', () => {
    expect(toSlug('Audio & Video!!')).toBe('audio-video');
  });

  it('keeps numbers', () => {
    expect(toSlug('Top 10 Picks')).toBe('top-10-picks');
  });
});
