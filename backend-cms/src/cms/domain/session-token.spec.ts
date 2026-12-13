import { REMEMBER_MAX_AGE, createSessionToken, verifySessionToken } from './session-token.js';

const SECRET = 'x'.repeat(40);

describe('session token', () => {
  it('verifies a token it signed', () => {
    const token = createSessionToken(SECRET, 'admin');
    expect(verifySessionToken(token, SECRET, 'admin')).toBe('admin');
  });

  it('rejects a tampered, expired or foreign-user token', () => {
    const now = Date.now();
    const token = createSessionToken(SECRET, 'admin', 60, now);
    const [payload, mac] = token.split('.');
    expect(verifySessionToken(`${payload}x.${mac}`, SECRET, 'admin', now)).toBeNull();
    expect(verifySessionToken(token, 'y'.repeat(40), 'admin', now)).toBeNull();
    expect(verifySessionToken(token, SECRET, 'admin', now + 61_000)).toBeNull();
    expect(verifySessionToken(token, SECRET, 'someone-else', now)).toBeNull();
  });

  it('refuses a short secret', () => {
    expect(() => createSessionToken('short', 'admin')).toThrow();
    expect(verifySessionToken('a.b', 'short', 'admin')).toBeNull();
  });

  it('keeps "remember me" tokens valid for 10 days, not longer', () => {
    const now = Date.now();
    const token = createSessionToken(SECRET, 'admin', REMEMBER_MAX_AGE, now);
    expect(verifySessionToken(token, SECRET, 'admin', now + (REMEMBER_MAX_AGE - 60) * 1000)).toBe('admin');
    expect(verifySessionToken(token, SECRET, 'admin', now + (REMEMBER_MAX_AGE + 1) * 1000)).toBeNull();
  });
});
