import assert from 'node:assert/strict';
import { test } from 'node:test';
import { emptyBoard, isDraw, isValidMove, nextPlayer, play, winner, WIN_LINES } from '../web/xo/game.js';
import { startApp } from './helpers.js';

const playAll = moves => moves.reduce(play, emptyBoard());

// Written out by hand so a wrong entry in WIN_LINES cannot vouch for itself.
const LINES = {
	'top row': [0, 1, 2],
	'middle row': [3, 4, 5],
	'bottom row': [6, 7, 8],
	'left column': [0, 3, 6],
	'middle column': [1, 4, 7],
	'right column': [2, 5, 8],
	'falling diagonal': [0, 4, 8],
	'rising diagonal': [2, 4, 6],
};

test('there are exactly eight win lines', () => {
	assert.deepEqual(WIN_LINES, Object.values(LINES));
});

for (const [name, line] of Object.entries(LINES)) {
	for (const player of ['X', 'O']) {
		test(`${player} wins on the ${name}`, () => {
			const board = emptyBoard().map((_, i) => (line.includes(i) ? player : null));
			assert.deepEqual(winner(board), { player, line });
			assert.equal(isDraw(board), false);
		});
	}
}

test('an empty or unfinished board has no winner and is not a draw', () => {
	for (const board of [emptyBoard(), playAll([4, 0, 8])]) {
		assert.equal(winner(board), null);
		assert.equal(isDraw(board), false);
	}
});

test('a full board without a line is a draw', () => {
	const board = playAll([0, 1, 2, 4, 3, 5, 7, 6, 8]);
	assert.equal(winner(board), null);
	assert.equal(isDraw(board), true);
});

test('a win on the last cell is not a draw', () => {
	const board = playAll([0, 1, 2, 3, 4, 5, 7, 6, 8]);
	assert.equal(winner(board).player, 'X');
	assert.equal(isDraw(board), false);
});

test('players alternate, starting with X', () => {
	assert.equal(nextPlayer(emptyBoard()), 'X');
	assert.equal(nextPlayer(playAll([4])), 'O');
	assert.equal(nextPlayer(playAll([4, 0])), 'X');
});

test('play returns a new board and leaves the old one alone', () => {
	const before = emptyBoard();
	assert.equal(play(before, 4)[4], 'X');
	assert.deepEqual(before, emptyBoard());
});

test('rejects a taken cell', () => {
	const board = playAll([4]);
	assert.equal(isValidMove(board, 4), false);
	assert.throws(() => play(board, 4), RangeError);
});

test('rejects anything that is not a cell index', () => {
	for (const index of [-1, 9, 1.5, '0', NaN, null, undefined]) {
		assert.equal(isValidMove(emptyBoard(), index), false, String(index));
		assert.throws(() => play(emptyBoard(), index), RangeError);
	}
});

test('rejects moves after a win', () => {
	const board = playAll([0, 3, 1, 4, 2]);
	assert.equal(isValidMove(board, 8), false);
	assert.throws(() => play(board, 8), RangeError);
});

test('the server serves the game at /xo/', async t => {
	const app = await startApp();
	t.after(() => app.close());

	const redirect = await fetch(`${app.url}/xo`, { redirect: 'manual' });
	assert.equal(redirect.status, 301);
	assert.equal(redirect.headers.get('location'), '/xo/');

	for (const [path, type] of [['/xo/', 'text/html'], ['/xo/xo.css', 'text/css'], ['/xo/xo.js', 'text/javascript'], ['/xo/game.js', 'text/javascript']]) {
		const res = await fetch(app.url + path);
		assert.equal(res.status, 200, path);
		assert.ok(res.headers.get('content-type').startsWith(type), path);
	}
});
