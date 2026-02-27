// ===========================
//  Db.js — Conexión a MySQL
// ===========================

const mysql = require('mysql2/promise');

// -------------------------------------------------
// Configuración del Pool de conexiones
// Cambia host, user, password y database según tu BD
// -------------------------------------------------
const pool = mysql.createPool({
  host:               'localhost',
  user:               'root',
  password:           '',          // ← tu contraseña MySQL
  database:           'eduprime',  // ← nombre de tu base de datos
  waitForConnections: true,
  connectionLimit:    10,
  queueLimit:         0
});

// Verificar conexión al arrancar
(async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Pool MySQL listo — Base de datos: eduprime');
    connection.release();
  } catch (error) {
    console.error('❌ Error MySQL:', error.message);
    console.error('   Verifica host, usuario, contraseña y que la base de datos exista.');
  }
})();

module.exports = pool;
