import fs from 'node:fs/promises';

const PAGE = new URL('../../web/xo/index.html', import.meta.url);

/** The X/O page. Its CSS and scripts are served as ordinary static files. */
export function xoRoutes(router) {
	router.get('/xo', ({ res }) => {
		res.writeHead(301, { location: '/xo/' });
		res.end();
	});
	router.get('/xo/', async ({ res }) => {
		const page = await fs.readFile(PAGE);
		res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
		res.end(page);
	});
}
