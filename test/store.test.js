import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { NoteStore } from '../server/lib/store.js';

test('ids stay unique after a delete', async () => {
	const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'store-'));
	const store = new NoteStore(path.join(dir, 'notes.json'));
	const a = await store.create({ title: 'a' });
	await store.create({ title: 'b' });
	await store.remove(a.id);
	const c = await store.create({ title: 'c' });
	assert.equal(new Set((await store.list()).map(n => n.id)).size, 2);
	assert.equal(c.id, 3);
	await fs.rm(dir, { recursive: true, force: true });
});
