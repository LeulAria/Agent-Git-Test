import assert from 'node:assert/strict';
import { test } from 'node:test';
import { exportJson } from '../server/lib/export.js';

test('exportJson round-trips', () => {
	const notes = [{ id: 1, title: 'A', body: 'b' }];
	assert.deepEqual(JSON.parse(exportJson(notes)), notes);
});

import { exportCsv } from '../server/lib/export.js';

test('exportCsv quotes cells', () => {
	assert.equal(exportCsv([{ id: 1, title: 'Say "hi"', body: 'a,b' }]), 'id,title,body\n"1","Say ""hi""","a,b"');
});
