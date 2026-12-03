import test from 'node:test';
import assert from 'node:assert/strict';
import {kyivClock, pickupOptions, pickupSummary} from '../src/utils/demoPickup.js';

test('opens and closes according to Kyiv winter and summer time', () => {
  assert.equal(kyivClock(new Date('2026-12-03T07:00:00Z')).minute, 540);
  assert.equal(kyivClock(new Date('2026-07-03T06:00:00Z')).minute, 540);
  assert.equal(pickupOptions(new Date('2026-12-03T07:00:00Z')).asap, true);
  assert.equal(pickupOptions(new Date('2026-12-03T06:59:00Z')).asap, false);
  assert.equal(pickupOptions(new Date('2026-12-03T17:50:00Z')).asap, false);
  assert.equal(pickupOptions(new Date('2026-12-03T18:00:00Z')).asap, false);
});

test('the end-of-day picker rolls over to tomorrow without overnight slots', () => {
  const now = new Date('2026-12-03T19:20:00Z');
  assert.equal(pickupOptions(now).days[0].id, '2026-12-04');
  assert.equal(pickupOptions(now).days[0].slots[0], '09:00');
  assert.equal(pickupOptions(now).days[0].slots.at(-1), '19:45');
  assert.equal(pickupSummary({mode:'scheduled',date:'2026-12-03',time:'19:45'}, now), null);
  assert.equal(pickupSummary({mode:'scheduled',date:'2026-12-04',time:'02:00'}, now), null);
  assert.match(pickupSummary({mode:'scheduled',date:'2026-12-04',time:'09:00'}, now), /09:00/);
});

test('a past same-day slot and a future slot without lead time are invalid', () => {
  const now = new Date('2026-12-03T12:08:00Z');
  assert.equal(pickupOptions(now).days[0].slots[0], '14:30');
  for (const time of ['14:00', '14:15', '20:00']) {
    assert.equal(pickupSummary({mode:'scheduled',date:'2026-12-03',time}, now), null);
  }
});

test('the current date is the Kyiv civil day near UTC midnight', () => {
  assert.equal(kyivClock(new Date('2026-01-01T22:01:00Z')).date, '2026-01-02');
});
