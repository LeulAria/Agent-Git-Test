import { serveStatic } from '../static.js';

/** The X/O game. Its assets under /xo/ are served by the static handler. */
export function xoRoutes(router) {
	router.get('/xo', ({ res }) => {
		// The trailing slash makes the page's relative asset URLs resolve.
		res.writeHead(301, { location: '/xo/' });
		res.end();
	});
	router.get('/xo/', ({ res }) => serveStatic({ method: 'GET', url: '/xo/index.html' }, res));
}
