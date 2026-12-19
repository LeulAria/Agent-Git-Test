import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filterByTag, tags } from '../tags.js';

test('tags keep hyphens', () => {
	assert.deepEqual(tags({ body: 'plan #road-trip and #food' }), ['road-trip', 'food']);
});

test('filterByTag ignores case', () => {
	const notes = [{ body: '#Work stuff' }, { body: 'nothing' }, { body: '#work again' }];
	assert.equal(filterByTag(notes, 'work').length, 2);
});

test('notes without a body have no tags', () => {
	assert.deepEqual(tags({}), []);
});
