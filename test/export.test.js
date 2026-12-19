import assert from 'node:assert/strict';
import { test } from 'node:test';
import { exportJson } from '../server/lib/export.js';

test('exportJson round-trips', () => {
	const notes = [{ id: 1, title: 'A', body: 'b' }];
	assert.deepEqual(JSON.parse(exportJson(notes)), notes);
});
