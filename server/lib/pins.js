/** Pinned notes first, then the rest, each group newest first. */
export function sortPinned(notes) {
	return [...notes].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.updatedAt - a.updatedAt);
}
