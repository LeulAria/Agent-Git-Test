// End-to-end check of the X/O page in headless Chromium: node test/xo.browser.mjs
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SHOTS = fileURLToPath(new URL('../docs/xo/', import.meta.url));
const URL_XO = 'http://localhost:3000/xo/';

/** Starts the real server on port 3000 and resolves once it is listening. */
function startServer() {
	const child = spawn(process.execPath, ['server/index.js'], { cwd: ROOT, env: { ...process.env, PORT: '3000' } });
	return new Promise((resolve, reject) => {
		let output = '';
		const timer = setTimeout(() => {
			child.kill();
			reject(new Error(`server did not start:\n${output}`));
		}, 10_000);
		const onData = chunk => {
			output += chunk;
			if (output.includes('localhost:3000')) {
				clearTimeout(timer);
				resolve(child);
			}
		};
		child.stdout.on('data', onData);
		child.stderr.on('data', onData);
		child.on('exit', code => {
			clearTimeout(timer);
			reject(new Error(`server exited with ${code} (is port 3000 busy?):\n${output}`));
		});
	});
}

let server;
let browser;
try {
	server = await startServer();
	browser = await chromium.launch();
	const page = await browser.newPage({ viewport: { width: 480, height: 800 } });
	const errors = [];
	page.on('pageerror', err => errors.push(err.message));
	page.on('console', msg => msg.type() === 'error' && errors.push(`${msg.text()} ${msg.location().url}`));

	const cells = page.locator('#board .cell');
	const shot = name => page.screenshot({ path: `${SHOTS}${name}.png`, fullPage: true });
	const expectState = async ({ turn, banner, x, o, draw }) => {
		assert.equal(await page.textContent('#turn'), turn);
		assert.equal(await page.textContent('#banner'), banner);
		assert.equal(await page.textContent('#score-x'), String(x));
		assert.equal(await page.textContent('#score-o'), String(o));
		assert.equal(await page.textContent('#score-draw'), String(draw));
	};
	const marks = async () => (await cells.allTextContents()).map(t => t || '.').join('');
	const winningCells = () => page.locator('.cell.win').count();

	await mkdir(SHOTS, { recursive: true });
	await page.goto(URL_XO);
	await expectState({ turn: "X's turn", banner: '', x: 0, o: 0, draw: 0 });
	await shot('start');

	// Game 1, mouse: X takes the top row.
	for (const i of [0, 3, 1, 4, 2]) {
		await cells.nth(i).click();
	}
	await expectState({ turn: 'Round over', banner: 'X wins!', x: 1, o: 0, draw: 0 });
	assert.deepEqual(await cells.evaluateAll(els => els.flatMap((el, i) => (el.classList.contains('win') ? [i] : []))), [0, 1, 2]);
	// A move after the win is ignored.
	await cells.nth(8).click({ force: true });
	assert.equal(await marks(), 'XXXOO....');
	await shot('x-wins');

	await page.click('#new-round');
	await expectState({ turn: "X's turn", banner: '', x: 1, o: 0, draw: 0 });
	assert.equal(await marks(), '.........');
	assert.equal(await winningCells(), 0);

	// Game 2, keyboard only: arrows from the focused cell, Enter to place.
	let at = 4;
	const enterAt = async target => {
		const down = Math.floor(target / 3) - Math.floor(at / 3);
		const right = (target % 3) - (at % 3);
		for (let n = 0; n < Math.abs(down); n++) {
			await page.keyboard.press(down > 0 ? 'ArrowDown' : 'ArrowUp');
		}
		for (let n = 0; n < Math.abs(right); n++) {
			await page.keyboard.press(right > 0 ? 'ArrowRight' : 'ArrowLeft');
		}
		at = target;
		await page.keyboard.press('Enter');
	};
	await enterAt(0);
	await enterAt(0); // taken cell: ignored, still O's turn
	await expectState({ turn: "O's turn", banner: '', x: 1, o: 0, draw: 0 });
	for (const i of [1, 2, 4, 3, 5, 7, 6, 8]) {
		await enterAt(i);
	}
	assert.equal(await marks(), 'XOXXOOOXX');
	await expectState({ turn: 'Round over', banner: "It's a draw", x: 1, o: 0, draw: 1 });
	assert.equal(await winningCells(), 0);
	await shot('draw');

	await page.click('#new-round');
	await expectState({ turn: "X's turn", banner: '', x: 1, o: 0, draw: 1 });
	assert.equal(await marks(), '.........');

	assert.deepEqual(errors, []);
	console.log('browser test passed');
} finally {
	await browser?.close();
	server?.kill();
}
