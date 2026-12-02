import { describe, expect, it } from 'vitest';
import { compareVersions, isMajorUpgrade, isValidVersion } from '../src/semver.js';

describe('semver', () => {
  it('orders releases and prereleases', () => {
    const sorted = ['1.0.0', '0.2.0', '0.2.0-beta.10', '0.2.0-beta.2', '0.1.0', '0.2.0-alpha.1'].sort(compareVersions);
    expect(sorted).toEqual(['0.1.0', '0.2.0-alpha.1', '0.2.0-beta.2', '0.2.0-beta.10', '0.2.0', '1.0.0']);
  });

  it('validates versions', () => {
    expect(isValidVersion('0.1.0-beta.1')).toBe(true);
    expect(isValidVersion('latest')).toBe(false);
  });

  it('treats a 0.x minor bump and any major bump as major', () => {
    expect(isMajorUpgrade('0.1.3', '0.2.0')).toBe(true);
    expect(isMajorUpgrade('0.1.0', '0.1.5')).toBe(false);
    expect(isMajorUpgrade('1.2.0', '1.9.0')).toBe(false);
    expect(isMajorUpgrade('1.9.0', '2.0.0')).toBe(true);
  });
});
