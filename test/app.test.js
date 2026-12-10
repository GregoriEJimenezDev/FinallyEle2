const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/app');

describe('Aplicación web Hola Mundo', () => {
  let server;
  let baseUrl;

  before(async () => {
    const app = createApp();
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  it('GET / responde 200 con "Hola Mundo"', async () => {
    const response = await fetch(`${baseUrl}/`);
    const body = await response.text();

    assert.equal(response.status, 200);
    assert.equal(body, 'Hola Mundo');
  });

  it('GET /health responde 200 con {"status":"ok"}', async () => {
    const response = await fetch(`${baseUrl}/health`);
    const contentType = response.headers.get('content-type') || '';
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.match(contentType, /application\/json/);
    assert.deepEqual(body, { status: 'ok' });
  });

  it('GET /ruta-inexistente responde 404', async () => {
    const response = await fetch(`${baseUrl}/ruta-inexistente`);
    assert.equal(response.status, 404);
  });
});
