import { emptyBoard, findWinner, isDraw, isValidMove, nextPlayer } from './game.js';

const $ = id => document.getElementById(id);
const boardEl = $('board');
const score = { X: 0, O: 0, draw: 0 };
const STEPS = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };

let board = emptyBoard();
let player = 'X';
let active = 4;

const cells = board.map((_, index) => {
	const cell = document.createElement('button');
	cell.type = 'button';
	cell.className = 'cell';
	cell.addEventListener('click', () => play(index));
	cell.addEventListener('focus', () => setActive(index));
	boardEl.append(cell);
	return cell;
});

/** Only one cell is in the tab order; arrow keys move between cells. */
function setActive(index) {
	active = index;
	cells.forEach((cell, i) => {
		cell.tabIndex = i === index ? 0 : -1;
	});
}

function play(index) {
	if (!isValidMove(board, index)) {
		return;
	}
	board[index] = player;
	const win = findWinner(board);
	if (win) {
		score[win.player] += 1;
	} else if (isDraw(board)) {
		score.draw += 1;
	} else {
		player = nextPlayer(player);
	}
	render();
}

function render() {
	const win = findWinner(board);
	const draw = isDraw(board);
	const over = Boolean(win) || draw;

	cells.forEach((cell, i) => {
		const mark = board[i];
		cell.textContent = mark ?? '';
		cell.dataset.mark = mark ?? '';
		cell.classList.toggle('win', win?.line.includes(i) ?? false);
		// aria-disabled rather than disabled, so a filled cell keeps keyboard focus.
		cell.setAttribute('aria-disabled', String(over || Boolean(mark)));
		cell.setAttribute('aria-label', `Row ${Math.floor(i / 3) + 1}, column ${(i % 3) + 1}: ${mark ?? 'empty'}`);
	});

	boardEl.dataset.player = player;
	$('turn').textContent = over ? 'Round over' : `${player}'s turn`;
	$('banner').textContent = win ? `${win.player} wins!` : draw ? "It's a draw" : '';
	$('score-x').textContent = score.X;
	$('score-o').textContent = score.O;
	$('score-draw').textContent = score.draw;
}

$('new-round').addEventListener('click', () => {
	board = emptyBoard();
	player = 'X';
	render();
	cells[4].focus();
});

document.addEventListener('keydown', event => {
	const step = STEPS[event.key];
	if (!step || event.altKey || event.ctrlKey || event.metaKey) {
		return;
	}
	event.preventDefault();
	// From outside the board, the first arrow press just focuses the current cell.
	if (!cells.includes(document.activeElement)) {
		cells[active].focus();
		return;
	}
	const row = (Math.floor(active / 3) + step[0] + 3) % 3;
	const column = ((active % 3) + step[1] + 3) % 3;
	cells[row * 3 + column].focus();
});

setActive(active);
render();
cells[active].focus();
