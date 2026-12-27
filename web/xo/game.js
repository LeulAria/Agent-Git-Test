/** Pure X/O rules. A board is an array of 9 cells, row by row: 'X', 'O' or null. */

export const WIN_LINES = Object.freeze([
	[0, 1, 2], [3, 4, 5], [6, 7, 8],
	[0, 3, 6], [1, 4, 7], [2, 5, 8],
	[0, 4, 8], [2, 4, 6],
].map(line => Object.freeze(line)));

export function emptyBoard() {
	return Array(9).fill(null);
}

/** Returns `{ player, line }` for a completed line, otherwise null. */
export function winner(board) {
	for (const line of WIN_LINES) {
		const [a, b, c] = line;
		if (board[a] && board[a] === board[b] && board[a] === board[c]) {
			return { player: board[a], line };
		}
	}
	return null;
}

export function isDraw(board) {
	return board.every(Boolean) && !winner(board);
}

/** X moves first, so X is next whenever both have moved equally often. */
export function nextPlayer(board) {
	const count = mark => board.filter(cell => cell === mark).length;
	return count('X') === count('O') ? 'X' : 'O';
}

export function isValidMove(board, index) {
	return Number.isInteger(index) && index >= 0 && index < 9 && !board[index] && !winner(board);
}

/** Returns a new board with the next player's mark. Throws on a rejected move. */
export function play(board, index) {
	if (!isValidMove(board, index)) {
		throw new RangeError(`Invalid move: ${index}`);
	}
	return board.with(index, nextPlayer(board));
}
