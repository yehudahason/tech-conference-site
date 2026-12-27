import assert from 'node:assert/strict';
import { test } from 'node:test';
import data from '../src/data.json' with { type: 'json' };

const { conference, talks, tracks, speakers } = data;

test('talk, track and speaker IDs are unique', () => {
  for (const records of [talks, tracks, speakers]) {
    assert.ok(records.every(record => typeof record.id === 'string' && record.id.length > 0));
    assert.equal(new Set(records.map(record => record.id)).size, records.length);
  }
});

test('every talk references an existing speaker and track', () => {
  const speakerIds = new Set(speakers.map(speaker => speaker.id));
  const trackIds = new Set(tracks.map(track => track.id));
  for (const talk of talks) {
    assert.ok(speakerIds.has(talk.speakerId), `${talk.id}: missing speaker`);
    assert.ok(trackIds.has(talk.trackId), `${talk.id}: missing track`);
  }
  for (const speaker of speakers) {
    assert.ok(talks.some(talk => talk.speakerId === speaker.id), `${speaker.id}: missing talk`);
  }
});

test('each of the three conference days has talks and no talk is outside the conference', () => {
  const dayCount = (Date.parse(conference.endDate) - Date.parse(conference.startDate)) / 86400000 + 1;
  assert.equal(dayCount, 3);
  assert.deepEqual([...new Set(talks.map(talk => talk.day))].sort(), [1, 2, 3]);
});

function minutes(time) {
  assert.match(time, /^(?:[01]?\d|2[0-3]):[0-5]\d$/);
  const [hours, mins] = time.split(':').map(Number);
  return hours * 60 + mins;
}

test('talks have valid time ranges and are displayed chronologically each day', () => {
  for (const talk of talks) {
    assert.ok(minutes(talk.startTime) < minutes(talk.endTime), `${talk.id}: invalid time range`);
    assert.ok(talk.location.trim(), `${talk.id}: missing location`);
  }
  for (const day of [1, 2, 3]) {
    const starts = talks.filter(talk => talk.day === day).map(talk => minutes(talk.startTime));
    assert.deepEqual(starts, [...starts].sort((a, b) => a - b));
  }
});

test('talks do not double-book a location or speaker', () => {
  for (const [index, a] of talks.entries()) {
    for (const b of talks.slice(index + 1)) {
      if (a.day !== b.day) continue;
      const overlap = minutes(a.startTime) < minutes(b.endTime) && minutes(b.startTime) < minutes(a.endTime);
      if (overlap) {
        assert.notEqual(a.location, b.location, `${a.id} and ${b.id}: room conflict`);
        assert.notEqual(a.speakerId, b.speakerId, `${a.id} and ${b.id}: speaker conflict`);
      }
    }
  }
});
