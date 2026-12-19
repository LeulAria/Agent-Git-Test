/** Every note as pretty JSON, for a download. */
export function exportJson(notes) {
	return JSON.stringify(notes, null, 2);
}

const cell = value => `"${String(value ?? '').replaceAll('"', '""')}"`;

/** Every note as CSV: id, title, body. */
export function exportCsv(notes) {
	return ['id,title,body', ...notes.map(n => [n.id, n.title, n.body].map(cell).join(','))].join('\n');
}
