export const TAG_PATTERN = /#[\w-]+/g;

export function tags(note) {
	return (String(note.body ?? '').match(TAG_PATTERN) || []).map(t => t.slice(1));
}

export function hasTag(note, tag) {
	return tags(note).some(t => t.toLowerCase() === tag.toLowerCase());
}

/** Notes carrying `tag`, ignoring case. */
export function filterByTag(notes, tag) {
	return notes.filter(note => hasTag(note, tag));
}
