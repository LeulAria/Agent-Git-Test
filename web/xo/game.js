/** Pure tic-tac-toe rules. A board is an array of 9 cells: 'X', 'O' or null. */

export const WIN_LINES = Object.freeze([
	[0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
	[0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
	[0, 4, 8], [2, 4, 6], // diagonals
].map(line => Object.freeze(line)));

export function emptyBoard() {
	return Array(9).fill(null);
}

/** Returns { player, line } for the first completed line, or null. */
export function findWinner(board) {
	for (const line of WIN_LINES) {
		const [a, b, c] = line;
		if (board[a] && board[a] === board[b] && board[a] === board[c]) {
			return { player: board[a], line };
		}
	}
	return null;
}

export function isDraw(board) {
	return board.every(Boolean) && !findWinner(board);
}

/** A move needs a real, empty cell on a board that has no winner yet. */
export function isValidMove(board, index) {
	return Number.isInteger(index) && index >= 0 && index < 9 && !board[index] && !findWinner(board);
}

export function nextPlayer(player) {
	return player === 'X' ? 'O' : 'X';
}
