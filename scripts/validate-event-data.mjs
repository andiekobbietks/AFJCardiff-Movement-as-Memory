import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const config = JSON.parse(readFileSync('public/data/cms-config.json', 'utf8'));
const html = readFileSync('index.html', 'utf8');

function uniqueBy(items, key, label) {
  const values = items.map((item) => item[key]);
  assert.equal(new Set(values).size, values.length, `${label} must be unique`);
}

function isTime(value) {
  return typeof value === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
}

assert.ok(config.event && /^\d{4}-\d{2}-\d{2}$/.test(config.event.date), 'event.date must be YYYY-MM-DD');
assert.ok(Array.isArray(config.tickets) && config.tickets.length > 0, 'tickets must be a non-empty array');
uniqueBy(config.tickets, 'id', 'ticket IDs');

for (const ticket of config.tickets) {
  for (const field of ['allocation', 'sold', 'left', 'price']) {
    assert.ok(Number.isSafeInteger(ticket[field]) && ticket[field] >= 0, `ticket ${ticket.id}: ${field} must be a non-negative integer`);
  }
  assert.equal(ticket.sold + ticket.left, ticket.allocation, `ticket ${ticket.id}: sold + left must equal allocation`);
}

assert.ok(Array.isArray(config.sessions) && config.sessions.length > 0, 'sessions must be a non-empty array');
uniqueBy(config.sessions, 'id', 'session IDs');
const speakerIds = new Set((config.speakers ?? []).map((speaker) => speaker.id));
uniqueBy(config.speakers ?? [], 'id', 'speaker IDs');

for (const session of config.sessions) {
  assert.ok(isTime(session.start) && isTime(session.end), `session ${session.id}: start/end must use HH:MM`);
  assert.ok(session.start < session.end, `session ${session.id}: end must be after start`);
  for (const speakerId of session.speakers ?? []) {
    assert.ok(speakerIds.has(speakerId), `session ${session.id}: unknown speaker ${speakerId}`);
  }
}

const scanner = config.scanner ?? {};
assert.ok(Array.isArray(scanner.acceptedPrefixes) && scanner.acceptedPrefixes.every((prefix) => typeof prefix === 'string' && prefix.length > 0), 'scanner.acceptedPrefixes must contain non-empty strings');
assert.ok(typeof scanner.verifyEndpoint === 'string', 'scanner.verifyEndpoint must be a string');
if (scanner.verifyEndpoint) {
  assert.ok(scanner.verifyEndpoint.startsWith('/') || scanner.verifyEndpoint.startsWith('https://'), 'scanner.verifyEndpoint must be same-origin or HTTPS');
}
assert.ok(Array.isArray(scanner.passes), 'scanner.passes must be an array');
uniqueBy(scanner.passes, 'code', 'scanner pass codes');
for (const pass of scanner.passes) {
  assert.ok(['valid', 'checked_in', 'revoked'].includes(pass.status), `pass ${pass.code}: invalid status`);
}

const snapshot = html.match(/<script id="cms-config-inline" type="application\/json">([\s\S]*?)<\/script>/);
assert.ok(snapshot, 'index.html must contain the inline CMS snapshot');
assert.deepEqual(JSON.parse(snapshot[1]), config, 'inline CMS snapshot must match public/data/cms-config.json');

console.log('Event content validation passed.');
