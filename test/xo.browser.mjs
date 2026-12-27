// End-to-end check in headless Chromium. Run with: node test/xo.browser.mjs
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const shots = path.join(root, 'docs/xo');
const URL_XO = 'http://localhost:3000/xo/';

/** Starts our own server, and fails if it cannot listen (say, port 3000 is taken). */
function startServer(dataFile) {
	const child = spawn(process.execPath, ['server/index.js'], {
		cwd: root,
		env: { ...process.env, PORT: '3000', NOTES_FILE: dataFile },
	});
	let output = '';
	const ready = new Promise((resolve, reject) => {
		const read = chunk => {
			output += chunk;
			if (output.includes('Pulse Notes on')) resolve();
		};
		child.stdout.on('data', read);
		child.stderr.on('data', read);
		child.on('exit', code => reject(new Error(`Server exited (${code}):\n${output}`)));
	});
	return { child, ready };
}

const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'xo-browser-'));
const server = startServer(path.join(dir, 'notes.json'));
let browser;

try {
	await server.ready;
	await fs.mkdir(shots, { recursive: true });
	browser = await chromium.launch();
	const page = await browser.newPage({ viewport: { width: 480, height: 760 } });
	const errors = [];
	page.on('pageerror', error => errors.push(error.message));
	page.on('console', message => message.type() === 'error' && errors.push(message.text()));

	const cell = i => page.locator('.cell').nth(i);
	const text = selector => page.locator(selector).textContent();
	const expectState = async (banner, x, draws, o) => {
		assert.equal(await text('#banner'), banner);
		assert.deepEqual(
			[await text('#score-x'), await text('#score-draw'), await text('#score-o')],
			[x, draws, o].map(String),
		);
	};
	const clickAll = async moves => {
		for (const i of moves) await cell(i).click();
	};
	const newRound = async () => {
		await page.getByRole('button', { name: 'New round' }).click();
		assert.equal((await page.locator('.cell').allTextContents()).join(''), '');
		assert.equal(await text('#turn'), 'X’s turn');
		assert.equal(await page.locator('.cell.win').count(), 0);
	};

	await page.goto(URL_XO);
	await expectState('', 0, 0, 0);
	assert.equal(await text('#turn'), 'X’s turn');
	await page.screenshot({ path: path.join(shots, 'start.png') });

	// X takes the top row. A click on a taken cell changes nothing.
	await clickAll([0]);
	await cell(0).click({ force: true });
	assert.equal(await text('#turn'), 'O’s turn');
	await clickAll([3, 1, 4, 2]);
	await expectState('X wins!', 1, 0, 0);
	assert.deepEqual(await page.locator('.cell').evaluateAll(all => all.flatMap((c, i) => (c.matches('.win') ? [i] : []))), [0, 1, 2]);
	await cell(8).click({ force: true });
	assert.equal(await text('.cell >> nth=8'), '');
	await page.screenshot({ path: path.join(shots, 'x-wins.png') });

	await newRound();
	await expectState('', 1, 0, 0);

	await clickAll([0, 1, 2, 4, 3, 5, 7, 6, 8]);
	await expectState('It’s a draw!', 1, 1, 0);
	assert.equal(await page.locator('.cell.win').count(), 0);
	await page.screenshot({ path: path.join(shots, 'draw.png') });

	await newRound();
	await expectState('', 1, 1, 0);

	// Keyboard only: O wins the middle row. Focus starts on the top-left cell.
	const press = async (...keys) => {
		for (const key of keys) await page.keyboard.press(key);
	};
	await press('Enter'); // X 0
	await press('ArrowDown', 'Enter'); // O 3
	await press('ArrowUp', 'ArrowRight', 'Enter'); // X 1
	await press('ArrowDown', 'Enter'); // O 4
	await press('ArrowDown', 'ArrowRight', 'Enter'); // X 8
	await press('ArrowUp', 'Enter'); // O 5
	await expectState('O wins!', 1, 1, 1);
	await press('Enter'); // focus moved to New round
	await expectState('', 1, 1, 1);
	// Arrows wrap around the edges.
	await press('ArrowLeft', 'ArrowUp', 'Enter');
	assert.equal(await text('.cell >> nth=8'), 'X');

	assert.deepEqual(errors, []);
	console.log('browser test passed');
} finally {
	await browser?.close();
	server.child.kill();
	await fs.rm(dir, { recursive: true, force: true });
}
