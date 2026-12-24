'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const O = require('../js/organize.js');

const T1 = 1000;
const T2 = 2000;

test('KEY and limits', function () {
  assert.equal(O.KEY, 'fontcraft.organize.v1');
  assert.deepEqual([O.MAX_TAGS, O.TAG_LEN, O.NOTE_LEN, O.FAMILY_LEN], [12, 24, 1000, 80]);
  assert.deepEqual(O.blank(), { favorite: false, tags: [], note: '', at: 0 });
});

test('tagsFrom: text on commas, doubles in any case, length and count', function () {
  assert.deepEqual(O.tagsFrom(' condensed, 80s , , CONDENSED '), ['condensed', '80s']);
  assert.deepEqual(O.tagsFrom(['a', 'A', ' b  b ', 'x'.repeat(40)]), ['a', 'b b', 'x'.repeat(24)]);
  assert.equal(O.tagsFrom(Array.from({ length: 20 }, function (_, i) { return 't' + i; })).length, O.MAX_TAGS);
  assert.deepEqual(O.tagsFrom(null), []);
  assert.deepEqual(O.tagsFrom(''), []);
});

test('entry, empty and clean: bad values dropped, empty families left out', function () {
  const e = O.entry({ favorite: 1, tags: ['a', 'a'], note: 'hi\r\nthere', at: '1234.9' });
  assert.deepEqual(e, { favorite: true, tags: ['a'], note: 'hi\nthere', at: 1234 });
  assert.deepEqual(O.entry(null), { favorite: false, tags: [], note: '', at: 0 });
  assert.equal(O.empty({}), true);
  assert.equal(O.empty({ note: '   ' }), true);
  assert.equal(O.empty({ favorite: true }), false);
  assert.equal(O.empty({ tags: ['x'] }), false);
  const map = O.clean(JSON.stringify({ 'Riviera': { tags: ['80s'] }, 'Empty': {}, ' ': { favorite: true }, 'Bad': 'x' }));
  assert.deepEqual(Object.keys(map), ['Riviera']);
  assert.deepEqual(map.Riviera, { favorite: false, tags: ['80s'], note: '', at: 0 });
  assert.deepEqual(O.clean('not json'), {});
  assert.deepEqual(O.clean(['a']), {});
});

test('set, get, favorite and setNote keep the map updated', function () {
  let map = O.set({}, 'B16 Test', { tags: ['Condensed'], note: 'client x' }, T1);
  assert.deepEqual(O.get(map, 'B16 Test'), { favorite: false, tags: ['Condensed'], note: 'client x', at: T1 });
  assert.deepEqual(O.get(map, 'Other'), O.blank());
  map = O.favorite(map, 'B16 Test', true, T2);
  assert.equal(map['B16 Test'].favorite, true);
  assert.equal(map['B16 Test'].at, T2);
  map = O.setNote(map, 'B16 Test', 'kerning breaks above 60px', T2);
  assert.equal(map['B16 Test'].note, 'kerning breaks above 60px');
  map = O.favorite(map, 'Blank', false, T2);
  assert.equal('Blank' in map, false);
  map = O.setNote(map, 'B16 Test', '', T2);
  map = O.favorite(map, 'B16 Test', false, T2);
  map = O.removeTag(map, 'B16 Test', 'condensed', T2);
  assert.deepEqual(map, {});
  assert.deepEqual(O.set(map, '  ', { favorite: true }, T2), {});
});

test('addTag and removeTag: doubles, count and case', function () {
  let map = O.addTag({}, 'Riviera', '80s', T1);
  map = O.addTag(map, 'Riviera', '80S', T1);
  map = O.addTag(map, 'Riviera', 'serif', T1);
  assert.deepEqual(map.Riviera.tags, ['80s', 'serif']);
  for (let i = 0; i < 20; i++) map = O.addTag(map, 'Riviera', 'tag' + i, T1);
  assert.equal(map.Riviera.tags.length, O.MAX_TAGS);
  map = O.removeTag(map, 'Riviera', 'SERIF', T1);
  assert.equal(map.Riviera.tags.indexOf('serif'), -1);
  assert.equal(map.Riviera.tags.indexOf('80s') >= 0, true);
  assert.deepEqual(O.addTag({}, 'Riviera', '  ', T1), {});
});

test('merge: favorite wins, tags unite, imported note fills an empty one', function () {
  const mine = O.set({}, 'A', { favorite: false, tags: ['x'], note: '' }, T1);
  const theirs = O.set({}, 'A', { favorite: true, tags: ['X', 'y'], note: 'from file' }, T2);
  const merged = O.merge(mine, theirs);
  assert.deepEqual(merged.A, { favorite: true, tags: ['x', 'y'], note: 'from file', at: T2 });
  const mine2 = O.set({}, 'A', { favorite: true, tags: ['x'], note: 'mine' }, T2);
  const theirs2 = O.set({}, 'A', { favorite: false, tags: ['y'], note: '' }, T1);
  assert.deepEqual(O.merge(mine2, theirs2).A, { favorite: true, tags: ['x', 'y'], note: 'mine', at: T2 });
  const theirs3 = O.set({}, 'A', { note: 'newer' }, T1);
  assert.equal(O.merge(mine2, theirs3).A.note, 'newer');
  assert.deepEqual(O.merge(null, null), {});
});

test('list and allTags: sorted names and tags, no doubles', function () {
  let map = O.set({}, 'zeta', { tags: ['Serif', 'b'] }, T1);
  map = O.set(map, 'Alpha', { tags: ['serif', 'a'], favorite: true }, T1);
  map = O.set(map, 'beta', { note: 'n' }, T1);
  assert.deepEqual(O.list(map).map(function (r) { return r.family; }), ['Alpha', 'beta', 'zeta']);
  assert.deepEqual(O.list(map)[0], { family: 'Alpha', favorite: true, tags: ['serif', 'a'], note: '', at: T1 });
  assert.deepEqual(O.allTags(map), ['a', 'b', 'Serif']);
  assert.deepEqual(O.list({}), []);
});

test('filter: query over name, tags and note; tag and favorites filters', function () {
  let map = O.set({}, 'Riviera', { tags: ['80s', 'display'], note: 'for Client X' }, T1);
  map = O.set(map, 'B16 Test', { tags: ['condensed'], favorite: true }, T1);
  map = O.set(map, 'Mono Face', { favorite: true, tags: ['mono'] }, T1);
  const names = function (rows) { return rows.map(function (r) { return r.family; }); };
  assert.deepEqual(names(O.filter(map, {})), ['B16 Test', 'Mono Face', 'Riviera']);
  assert.deepEqual(names(O.filter(map, { query: 'client' })), ['Riviera']);
  assert.deepEqual(names(O.filter(map, { query: 'COND' })), ['B16 Test']);
  assert.deepEqual(names(O.filter(map, { query: 'mono' })), ['Mono Face']);
  assert.deepEqual(names(O.filter(map, { tag: 'display' })), ['Riviera']);
  assert.deepEqual(names(O.filter(map, { favorites: true })), ['B16 Test', 'Mono Face']);
  assert.deepEqual(names(O.filter(map, { favorites: true, tag: 'MONO' })), ['Mono Face']);
  assert.deepEqual(names(O.filter(map, { query: 'zzz' })), []);
  assert.deepEqual(names(O.filter(map, null)), ['B16 Test', 'Mono Face', 'Riviera']);
});

test('toJSON and fromJSON: round trip, merge-ready, clear errors', function () {
  let map = O.set({}, 'Riviera', { favorite: true, tags: ['80s'], note: 'line1\nline2' }, T1);
  const text = O.toJSON(map);
  const obj = JSON.parse(text);
  assert.equal(obj.app, 'fontcraft');
  assert.equal(obj.kind, 'organize');
  assert.equal(obj.version, 1);
  assert.deepEqual(obj.families, [{ family: 'Riviera', favorite: true, tags: ['80s'], note: 'line1\nline2', at: T1 }]);
  assert.deepEqual(O.fromJSON(text), map);
  assert.deepEqual(O.fromJSON(obj), map);
  assert.deepEqual(O.fromJSON(O.toJSON({})), {});
  assert.throws(function () { O.fromJSON('not json'); }, /Not a FontCraft organizer file\./);
  assert.throws(function () { O.fromJSON('{"kind":"other","families":[]}'); }, /Not a FontCraft organizer file\./);
  assert.throws(function () { O.fromJSON('{"kind":"organize","families":[]}'); }, /Not a FontCraft organizer file\./);
  assert.throws(function () { O.fromJSON('{"kind":"organize","version":2,"families":[]}'); }, /version is not supported/);
});
