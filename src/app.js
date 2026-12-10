const express = require('express');

/**
 * Crea y configura la instancia de la aplicación Express.
 * @returns {import('express').Express}
 */
function createApp() {
  const app = express();
  app.disable('x-powered-by');

  app.get('/', (_req, res) => {
    res.status(200).type('text/plain; charset=utf-8').send('Hola Mundo');
  });

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  return app;
}

module.exports = { createApp };
