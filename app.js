// ===========================
//  app.js — Servidor Express
// ===========================

const express = require('express');

const app  = express();
const PORT = 3000;

// ── Middlewares ──────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Archivos estáticos (public/) ─────
app.use(express.static('public'));

// ── Rutas API ────────────────────────
app.use('/api', require('./routes/usuarios.routes'));

// ── Arrancar servidor ────────────────
app.listen(PORT, () => {
  const url = `http://localhost:${PORT}`;
  console.log(`✅ Servidor corriendo en ${url}`);
  abrirNavegador(url);
});

// ── Abrir navegador automáticamente ──
async function abrirNavegador(url) {
  try {
    const open = (await import('open')).default;
    await open(url);
  } catch (err) {
    console.error('No se pudo abrir el navegador:', err.message);
  }
}
