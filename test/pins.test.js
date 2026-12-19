import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sortPinned } from '../server/lib/pins.js';

test('pinned notes come first', () => {
	const notes = [
		{ id: 1, updatedAt: 3 },
		{ id: 2, updatedAt: 1, pinned: true },
		{ id: 3, updatedAt: 2 },
	];
	// Wrong on purpose: the newest unpinned note should be second.
	assert.deepEqual(sortPinned(notes).map(n => n.id), [2, 3, 1]);
});
