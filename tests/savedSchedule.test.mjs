import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadSavedTalks, persistSavedTalks, toggleSavedTalk } from '../src/savedSchedule.ts';

const storageKey = 'devhorizon:saved-talks';
function memoryStorage() {
  const values = new Map();
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
}

test('saving a talk adds it without mutating the previous state', () => {
  const saved = ['tk_1'];
  assert.deepEqual(toggleSavedTalk(saved, 'tk_7'), ['tk_1', 'tk_7']);
  assert.deepEqual(saved, ['tk_1']);
});

test('toggling a saved talk removes it and leaves other bookmarks intact', () => {
  assert.deepEqual(toggleSavedTalk(['tk_1', 'tk_7'], 'tk_1'), ['tk_7']);
  assert.deepEqual(toggleSavedTalk(['tk_1'], 'tk_1'), []);
});

test('saved talks persist across storage reads and removals', () => {
  const storage = memoryStorage();
  assert.deepEqual(loadSavedTalks(storage), []);
  persistSavedTalks(['tk_1', 'tk_7'], storage);
  assert.equal(storage.getItem(storageKey), '["tk_1","tk_7"]');
  const reloaded = loadSavedTalks(storage);
  assert.deepEqual(reloaded, ['tk_1', 'tk_7']);
  persistSavedTalks(toggleSavedTalk(reloaded, 'tk_1'), storage);
  assert.deepEqual(loadSavedTalks(storage), ['tk_7']);
});

test('corrupt or incorrectly shaped storage does not break the schedule', () => {
  const storage = memoryStorage();
  for (const value of ['{bad json', 'null', '42', '"tk_1"', '{"id":"tk_1"}']) {
    storage.setItem(storageKey, value);
    assert.deepEqual(loadSavedTalks(storage), []);
  }
  storage.setItem(storageKey, '["tk_1",42,null,{},"tk_7"]');
  assert.deepEqual(loadSavedTalks(storage), ['tk_1', 'tk_7']);
});

test('blocked browser storage is handled gracefully', () => {
  const blocked = {
    getItem() { throw new Error('Access denied'); },
    setItem() { throw new Error('Access denied'); },
  };
  assert.deepEqual(loadSavedTalks(blocked), []);
  const saved = toggleSavedTalk([], 'tk_1');
  assert.doesNotThrow(() => persistSavedTalks(saved, blocked));
  assert.deepEqual(saved, ['tk_1']);
});
