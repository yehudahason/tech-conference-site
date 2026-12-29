import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getNavigationEffects, getPageTitle, normalizePathname } from '../src/navigation.ts';

const location = (pathname, state = null, hash = '') => ({ pathname, state, hash });

test('page titles work with or without trailing slashes', () => {
  assert.equal(normalizePathname('/'), '/');
  assert.equal(getPageTitle('/'), 'DevHorizon 2026');
  for (const [path, title] of [['/schedule', 'Schedule'], ['/speakers', 'Speakers']]) {
    for (const suffix of ['', '/', '//']) {
      assert.equal(getPageTitle(path + suffix), `${title} | DevHorizon 2026`);
    }
  }
});

test('link navigation scrolls and focuses main even when only search parameters change', () => {
  assert.deepEqual(getNavigationEffects('/schedule', location('/schedule'), 'PUSH'), { scrollToTop: true, focusMain: true });
  assert.deepEqual(getNavigationEffects('/', location('/schedule'), 'PUSH'), { scrollToTop: true, focusMain: true });
});

test('repeated footer navigation scrolls and focuses main without adding a history entry', () => {
  assert.deepEqual(getNavigationEffects('/schedule', location('/schedule', { scrollToMain: true }), 'REPLACE'), { scrollToTop: true, focusMain: true });
});

test('in-place filter and speaker dialog changes do not reset scroll or focus', () => {
  for (const path of ['/schedule', '/speakers']) {
    assert.deepEqual(getNavigationEffects(path, location(path), 'REPLACE'), { scrollToTop: false, focusMain: false });
  }
});

test('back and forward navigation leave scroll restoration to the browser', () => {
  assert.deepEqual(getNavigationEffects('/schedule', location('/schedule', { scrollToMain: true }), 'POP'), { scrollToTop: false, focusMain: false });
  assert.deepEqual(getNavigationEffects('/schedule', location('/speakers'), 'POP'), { scrollToTop: false, focusMain: true });
});

test('hash navigation and equivalent trailing-slash paths do not reset scroll or focus', () => {
  assert.deepEqual(getNavigationEffects('/schedule', location('/schedule', null, '#top'), 'PUSH'), { scrollToTop: false, focusMain: false });
  assert.deepEqual(getNavigationEffects('/schedule', location('/schedule/'), 'POP'), { scrollToTop: false, focusMain: false });
});
