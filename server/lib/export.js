/** Every note as pretty JSON, for a download. */
export function exportJson(notes) {
	return JSON.stringify(notes, null, 2);
}
