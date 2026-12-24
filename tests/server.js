// Static server that answers like GitHub Pages: index.html in directories, a redirect to add the
// last slash, 404.html for the rest. Usage: node tests/server.js <dir> <port>
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const [dir, port] = process.argv.slice(2);
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webmanifest: 'application/manifest+json', json: 'application/json' };

http.createServer((req, res) => {
	const url = decodeURIComponent(req.url.split('?')[0]);
	const send = (code, file) => {
		res.writeHead(code, { 'content-type': TYPES[path.extname(file).slice(1)] ?? 'application/octet-stream' });
		fs.createReadStream(file).pipe(res);
	};
	let file = path.join(dir, path.normalize(url));
	const stat = fs.statSync(file, { throwIfNoEntry: false });
	if (stat?.isDirectory()) {
		if (!url.endsWith('/')) return res.writeHead(301, { location: url + '/' }).end();
		file = path.join(file, 'index.html');
	}
	if (fs.existsSync(file) && fs.statSync(file).isFile()) return send(200, file);
	send(404, path.join(dir, '404.html'));
}).listen(+port);
