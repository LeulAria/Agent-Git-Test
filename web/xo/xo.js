import { emptyBoard, isDraw, isValidMove, nextPlayer, play, winner } from './game.js';

const boardEl = document.querySelector('#board');
const turnEl = document.querySelector('#turn');
const bannerEl = document.querySelector('#banner');
const newRoundEl = document.querySelector('#new-round');
const scoreEls = {
	X: document.querySelector('#score-x'),
	O: document.querySelector('#score-o'),
	draw: document.querySelector('#score-draw'),
};

const score = { X: 0, O: 0, draw: 0 };
let board = emptyBoard();
let focused = 0;

const cells = board.map((_, index) => {
	const cell = document.createElement('button');
	cell.type = 'button';
	cell.addEventListener('click', () => move(index));
	cell.addEventListener('focus', () => {
		focused = index;
		render();
	});
	boardEl.append(cell);
	return cell;
});

function move(index) {
	if (!isValidMove(board, index)) {
		return;
	}
	board = play(board, index);
	const won = winner(board);
	const over = won || isDraw(board);
	if (over) {
		score[won ? won.player : 'draw'] += 1;
	}
	render();
	if (over) {
		newRoundEl.focus();
	}
}

function render() {
	const won = winner(board);
	const draw = isDraw(board);
	cells.forEach((cell, i) => {
		const mark = board[i];
		cell.textContent = mark ?? '';
		cell.className = ['cell', mark?.toLowerCase(), won?.line.includes(i) && 'win'].filter(Boolean).join(' ');
		cell.tabIndex = i === focused ? 0 : -1;
		// aria-disabled rather than disabled, so arrow keys can still reach the cell.
		cell.setAttribute('aria-disabled', String(!isValidMove(board, i)));
		cell.setAttribute('aria-label', `Row ${Math.floor(i / 3) + 1}, column ${(i % 3) + 1}: ${mark ?? 'empty'}`);
	});
	turnEl.textContent = won || draw ? 'Round over' : `${nextPlayer(board)}’s turn`;
	bannerEl.textContent = won ? `${won.player} wins!` : draw ? 'It’s a draw!' : '';
	bannerEl.className = ['banner', won?.player.toLowerCase()].filter(Boolean).join(' ');
	for (const key of Object.keys(score)) {
		scoreEls[key].textContent = score[key];
	}
}

const STEPS = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };

// Listens on the document so the arrows also work before the board has focus.
document.addEventListener('keydown', event => {
	const step = STEPS[event.key];
	if (!step || event.altKey || event.ctrlKey || event.metaKey) {
		return;
	}
	event.preventDefault();
	if (cells.includes(document.activeElement)) {
		const row = (Math.floor(focused / 3) + step[0] + 3) % 3;
		const column = ((focused % 3) + step[1] + 3) % 3;
		focused = row * 3 + column;
	}
	cells[focused].focus();
});

// A held Enter would otherwise repeat the click, and could skip past the result.
document.addEventListener('keydown', event => {
	if (event.key === 'Enter' && event.repeat) {
		event.preventDefault();
	}
});

newRoundEl.addEventListener('click', () => {
	board = emptyBoard();
	focused = 0;
	render();
	cells[0].focus();
});

render();
