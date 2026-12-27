import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { emptyBoard, findWinner, isDraw, isValidMove, nextPlayer, WIN_LINES } from '../web/xo/game.js';
import { startApp } from './helpers.js';

/** Builds a board from 9 characters; "." is an empty cell. */
const boardOf = text => [...text].map(c => (c === '.' ? null : c));

// Written out by hand so a wrong or missing line in WIN_LINES fails the test.
const EXPECTED_LINES = {
	'top row': [0, 1, 2],
	'middle row': [3, 4, 5],
	'bottom row': [6, 7, 8],
	'left column': [0, 3, 6],
	'middle column': [1, 4, 7],
	'right column': [2, 5, 8],
	'falling diagonal': [0, 4, 8],
	'rising diagonal': [2, 4, 6],
};

describe('winner', () => {
	test('there are exactly eight win lines', () => {
		assert.equal(WIN_LINES.length, 8);
	});

	for (const [name, line] of Object.entries(EXPECTED_LINES)) {
		for (const player of ['X', 'O']) {
			test(`${player} wins on the ${name}`, () => {
				const board = emptyBoard();
				for (const i of line) {
					board[i] = player;
				}
				assert.deepEqual(findWinner(board), { player, line });
				assert.equal(isDraw(board), false);
			});
		}
	}

	test('no winner on an empty, partial or mixed line', () => {
		assert.equal(findWinner(emptyBoard()), null);
		assert.equal(findWinner(boardOf('XX.OO....')), null);
		assert.equal(findWinner(boardOf('XOX......')), null);
	});
});

describe('draw', () => {
	test('a full board without a line is a draw', () => {
		assert.equal(isDraw(boardOf('XOXXOOOXX')), true);
		assert.equal(isDraw(boardOf('OXOOXXXOO')), true);
	});

	test('a board with empty cells is not a draw', () => {
		assert.equal(isDraw(emptyBoard()), false);
		assert.equal(isDraw(boardOf('XOXXOOOX.')), false);
	});

	test('a win on the last cell is not a draw', () => {
		assert.equal(isDraw(boardOf('XXXOOXOXO')), false);
	});
});

describe('moves', () => {
	test('any empty cell is valid at the start', () => {
		for (let i = 0; i < 9; i++) {
			assert.equal(isValidMove(emptyBoard(), i), true);
		}
	});

	test('rejects a taken cell', () => {
		assert.equal(isValidMove(boardOf('X...O....'), 0), false);
		assert.equal(isValidMove(boardOf('X...O....'), 4), false);
	});

	test('rejects an index that is not a cell', () => {
		for (const index of [-1, 9, 1.5, NaN, '0', null, undefined]) {
			assert.equal(isValidMove(emptyBoard(), index), false, String(index));
		}
	});

	test('rejects every move after a win', () => {
		const board = boardOf('XXXOO....');
		for (let i = 0; i < 9; i++) {
			assert.equal(isValidMove(board, i), false);
		}
	});

	test('players alternate', () => {
		assert.equal(nextPlayer('X'), 'O');
		assert.equal(nextPlayer('O'), 'X');
	});
});

test('the server serves the game under /xo', async () => {
	const app = await startApp();
	try {
		const redirect = await fetch(`${app.url}/xo`, { redirect: 'manual' });
		assert.equal(redirect.status, 301);
		assert.equal(redirect.headers.get('location'), '/xo/');
		const files = { '/xo/': 'text/html', '/xo/xo.css': 'text/css', '/xo/xo.js': 'text/javascript', '/xo/game.js': 'text/javascript' };
		for (const [path, type] of Object.entries(files)) {
			const res = await fetch(app.url + path);
			assert.equal(res.status, 200, path);
			assert.ok(res.headers.get('content-type').startsWith(type), path);
			await res.arrayBuffer();
		}
	} finally {
		await app.close();
	}
});
