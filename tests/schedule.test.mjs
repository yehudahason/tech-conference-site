import assert from 'node:assert/strict';
import { test } from 'node:test';
import data from '../src/data.json' with { type: 'json' };
import { filterSchedule, getScheduleFilters, toggleSavedScheduleParams, updateScheduleParams } from '../src/schedule.ts';

const { talks, tracks } = data;
const publicTracks = tracks.filter(track => track.name !== 'Keynote');
const filtersFor = query => getScheduleFilters(new URLSearchParams(query), talks, publicTracks);
const resultsFor = (query, saved = []) => filterSchedule(talks, filtersFor(query), saved);
const ids = results => results.map(talk => talk.id);

test('defaults to day one, including the keynote', () => {
  assert.equal(filtersFor('').day, 1);
  assert.deepEqual(ids(resultsFor('')), ['tk_0', 'tk_1', 'tk_2', 'tk_3', 'tk_4', 'tk_5', 'tk_6']);
});

test('selects each conference day independently', () => {
  assert.deepEqual(ids(resultsFor('day=2')), ['tk_7', 'tk_8', 'tk_9', 'tk_10', 'tk_11', 'tk_12', 'tk_13']);
  assert.deepEqual(ids(resultsFor('day=3')), ['tk_14', 'tk_15', 'tk_16', 'tk_17', 'tk_18', 'tk_19']);
});

test('explicit All Days shows all talks in conference order', () => {
  assert.equal(filtersFor('day=all').day, 'all');
  assert.deepEqual(ids(resultsFor('day=all')), ids(talks));
});

test('invalid days fall back to day one', () => {
  for (const day of ['', '0', '4', 'nope', '2.5']) {
    assert.equal(filtersFor(`day=${day}`).day, 1, `day=${day}`);
  }
});

test('filters by an individual track on the selected day', () => {
  assert.deepEqual(ids(resultsFor('day=2&track=tr_1')), ['tk_7', 'tk_11']);
});

test('track links without an explicit day include every day', () => {
  for (const track of publicTracks) {
    const query = `track=${track.id}`;
    assert.equal(filtersFor(query).day, 'all');
    assert.deepEqual(ids(resultsFor(query)), ids(talks.filter(talk => talk.trackId === track.id)));
  }
  assert.deepEqual(ids(resultsFor('track=tr_1')), ['tk_4', 'tk_7', 'tk_11', 'tk_14']);
});

test('multiple selected tracks use OR while respecting the day', () => {
  assert.deepEqual(ids(resultsFor('day=2&track=tr_1&track=tr_3')), ['tk_7', 'tk_9', 'tk_11']);
});

test('unknown or unavailable track filters are ignored', () => {
  assert.deepEqual(ids(resultsFor('track=unknown&track=tr_0')), ids(resultsFor('')));
  assert.deepEqual(ids(resultsFor('track=unknown&track=tr_2')), ids(resultsFor('track=tr_2')));
});

test('My Schedule combines saved, day and track filters', () => {
  const saved = ['tk_1', 'tk_7', 'tk_9', 'tk_11'];
  assert.deepEqual(ids(resultsFor('day=2&saved=true', saved)), ['tk_7', 'tk_9', 'tk_11']);
  assert.deepEqual(ids(resultsFor('day=2&track=tr_1&saved=true', saved)), ['tk_7', 'tk_11']);
  assert.deepEqual(ids(resultsFor('day=2&saved=false', saved)), ids(resultsFor('day=2')));
});

test('My Schedule includes saved talks across all days by default', () => {
  const saved = ['tk_19', 'tk_7', 'tk_1'];
  assert.equal(filtersFor('saved=true').day, 'all');
  assert.deepEqual(ids(resultsFor('saved=true', ['tk_7'])), ['tk_7']);
  assert.deepEqual(ids(resultsFor('saved=true', saved)), ['tk_1', 'tk_7', 'tk_19']);
  assert.deepEqual(ids(resultsFor('saved=true&track=tr_1&track=tr_3', saved)), ['tk_7', 'tk_19']);
  assert.equal(filtersFor('saved=false').day, 1);
});

test('My Schedule can return an empty list without affecting other days', () => {
  assert.deepEqual(resultsFor('day=3&saved=true', ['tk_1']), []);
  assert.deepEqual(resultsFor('saved=true'), []);
  assert.deepEqual(ids(resultsFor('day=1&saved=true', ['tk_1', 'unknown'])), ['tk_1']);
});

test('a direct talk link selects its day and identifies the talk to expand', () => {
  const filters = filtersFor('talk=tk_19');
  assert.equal(filters.day, 3);
  assert.equal(filters.selectedTalk?.id, 'tk_19');
  assert.ok(ids(resultsFor('talk=tk_19')).includes('tk_19'));
  assert.equal(filtersFor('talk=unknown').day, 1);
  assert.equal(filtersFor('talk=unknown').selectedTalk, undefined);
});

test('changing filters after a direct talk link preserves the inferred day', () => {
  const params = new URLSearchParams('talk=tk_19');
  const next = updateScheduleParams(params, filtersFor(params), p => p.set('track', 'tr_3'));
  assert.equal(next.get('talk'), null);
  assert.equal(next.get('day'), '3');
  assert.deepEqual(ids(resultsFor(next)), ['tk_16', 'tk_19']);
  assert.equal(params.toString(), 'talk=tk_19', 'original search params must not be mutated');
});

test('an explicit day change overrides the inferred day', () => {
  const params = new URLSearchParams('talk=tk_19');
  const next = updateScheduleParams(params, filtersFor(params), p => p.set('day', '2'));
  assert.equal(next.get('day'), '2');
  assert.equal(next.has('talk'), false);
});

test('filter changes retain other selected filters', () => {
  const params = new URLSearchParams('day=2&track=tr_1&track=tr_3');
  const next = toggleSavedScheduleParams(params, filtersFor(params));
  assert.equal(next.get('day'), '2');
  assert.deepEqual(next.getAll('track'), ['tr_1', 'tr_3']);
  assert.equal(next.get('saved'), 'true');
});

test('turning on My Schedule does not materialize a default or inferred day', () => {
  for (const query of ['', 'talk=tk_19', 'talk=tk_0', 'track=tr_1']) {
    const params = new URLSearchParams(query);
    const next = toggleSavedScheduleParams(params, filtersFor(params));
    assert.equal(next.has('day'), false);
    assert.equal(next.has('talk'), false);
    assert.equal(next.get('saved'), 'true');
    assert.equal(filtersFor(next).day, 'all');
    assert.equal(params.toString(), query);
  }
});

test('users can explicitly choose All Days or a particular day without losing saved or track filters', () => {
  const params = new URLSearchParams('day=2&saved=true&track=tr_1');
  const all = updateScheduleParams(params, filtersFor(params), next => next.set('day', 'all'));
  assert.deepEqual(ids(resultsFor(all, ['tk_4', 'tk_7'])), ['tk_4', 'tk_7']);
  const one = updateScheduleParams(all, filtersFor(all), next => next.set('day', '1'));
  assert.deepEqual(ids(resultsFor(one, ['tk_4', 'tk_7'])), ['tk_4']);
  const off = toggleSavedScheduleParams(one, filtersFor(one));
  assert.equal(off.has('saved'), false);
  assert.equal(off.get('day'), '1');
  assert.equal(off.get('track'), 'tr_1');
});

test('track changes preserve a day selected by a direct talk on day one', () => {
  const params = new URLSearchParams('talk=tk_0');
  const next = updateScheduleParams(params, filtersFor(params), p => p.set('track', 'tr_1'));
  assert.equal(next.get('day'), '1');
  assert.deepEqual(ids(resultsFor(next)), ['tk_4']);
});

test('clearing search parameters restores the unfiltered first day', () => {
  const filters = filtersFor('');
  assert.equal(filters.day, 1);
  assert.deepEqual(filters.selectedTracks, []);
  assert.equal(filters.onlySaved, false);
});
