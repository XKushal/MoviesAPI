const {test, afterEach} = require('node:test');
const assert = require('node:assert/strict');
const app = require('./app');
const realFetch = global.fetch;
afterEach(() => { global.fetch = realFetch; });
async function withServer(fn) {
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  try { await fn(`http://127.0.0.1:${server.address().port}`); }
  finally { await new Promise(resolve => server.close(resolve)); }
}
test('search is encoded and sent only to the fixed HTTPS origin', async () => {
  let captured;
  global.fetch = async (url, options) => { captured = {url, options}; return {ok: true, json: async () => ({Search: []})}; };
  await withServer(async base => {
    const response = await realFetch(base + '/results?search=' + encodeURIComponent('film&apikey=attacker'));
    assert.equal(response.status, 200);
    assert.equal(captured.url.origin, 'https://omdbapi.com');
    assert.equal(captured.url.searchParams.get('s'), 'film&apikey=attacker');
    assert.notEqual(captured.url.searchParams.get('apikey'), 'attacker');
    assert.equal(captured.options.redirect, 'error');
    assert.ok(captured.options.signal instanceof AbortSignal);
  });
});
test('invalid search and upstream failure return a response', async () => {
  global.fetch = async () => ({ok: false});
  await withServer(async base => {
    assert.equal((await realFetch(base + '/results')).status, 400);
    assert.equal((await realFetch(base + '/results?search=film')).status, 502);
    assert.equal((await realFetch(base + '/')).status, 200);
  });
});
