const test = require('node:test');
const assert = require('node:assert');
const Issue = require('../models/Issue');

const fine = (dueAt, returnedAt) =>
  new Issue({ dueAt: new Date(dueAt), returnedAt: new Date(returnedAt) }).fine;

test('no fine up to the due time', () => {
  assert.equal(fine('2026-01-10T23:59:59Z', '2026-01-05T10:00:00Z'), 0);
  assert.equal(fine('2026-01-10T23:59:59Z', '2026-01-10T23:59:59Z'), 0);
});

test('₹2 for each day started after the due date', () => {
  assert.equal(fine('2026-01-10T23:59:59Z', '2026-01-11T09:00:00Z'), 2);
  assert.equal(fine('2026-01-10T23:59:59Z', '2026-01-15T09:00:00Z'), 10);
});
