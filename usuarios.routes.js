// ====================================
//  routes/usuarios.routes.js
// ====================================
const express = require('express');
const router  = express.Router();
const pool    = require('../Db');

// ── POST /api/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ success:false, message:'Correo y contraseña requeridos' });
  try {
    const [rows] = await pool.query(
      'SELECT id,nombre,apellido,email,password,rol,activo FROM usuarios WHERE email=? LIMIT 1', [email]
    );
    if (!rows.length) return res.status(401).json({ success:false, message:'Usuario no encontrado' });
    const u = rows[0];
    if (u.password !== password) return res.status(401).json({ success:false, message:'Contraseña incorrecta' });
    if (!u.activo) return res.status(403).json({ success:false, message:'Cuenta suspendida. Contacta al soporte.' });
    return res.json({ success:true, user:{ id:u.id, nombre:u.nombre, apellido:u.apellido, email:u.email, rol:u.rol } });
  } catch(err) {
    console.error('Login:', err.message);
    return res.status(500).json({ success:false, message:'Error interno' });
  }
});

// ── POST /api/registro
router.post('/registro', async (req, res) => {
  const { nombre, apellido, email, password } = req.body;
  if (!nombre || !email || !password)
    return res.status(400).json({ success:false, message:'Campos requeridos faltantes' });
  try {
    const [ex] = await pool.query('SELECT id FROM usuarios WHERE email=? LIMIT 1', [email]);
    if (ex.length) return res.status(409).json({ success:false, message:'El correo ya está registrado' });
    const [r] = await pool.query(
      'INSERT INTO usuarios(nombre,apellido,email,password,rol,activo,fecha_registro) VALUES(?,?,?,?,?,1,NOW())',
      [nombre, apellido||'', email, password, 'alumno']
    );
    return res.status(201).json({ success:true, userId:r.insertId });
  } catch(err) {
    console.error('Registro:', err.message);
    return res.status(500).json({ success:false, message:'Error interno' });
  }
});

// ── GET /api/usuarios
router.get('/usuarios', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id,nombre,apellido,email,rol,activo,fecha_registro FROM usuarios ORDER BY fecha_registro DESC'
    );
    return res.json({ success:true, data:rows });
  } catch { return res.status(500).json({ success:false, message:'Error interno' }); }
});

// ── POST /api/usuarios/:id/penalizar
router.post('/usuarios/:id/penalizar', async (req, res) => {
  const { motivo, tipo } = req.body;
  const activo = (tipo==='ban'||tipo==='suspend') ? 0 : 1;
  try {
    await pool.query('UPDATE usuarios SET activo=? WHERE id=?', [activo, req.params.id]);
    try {
      await pool.query(
        'INSERT INTO penalizaciones(usuario_id,motivo,tipo,fecha) VALUES(?,?,?,NOW())',
        [req.params.id, motivo||'', tipo||'warning']
      );
    } catch { /* tabla opcional */ }
    return res.json({ success:true });
  } catch { return res.status(500).json({ success:false, message:'Error interno' }); }
});

// ── POST /api/usuarios/:id/restaurar
router.post('/usuarios/:id/restaurar', async (req, res) => {
  try {
    await pool.query('UPDATE usuarios SET activo=1 WHERE id=?', [req.params.id]);
    return res.json({ success:true });
  } catch { return res.status(500).json({ success:false, message:'Error interno' }); }
});

// ── GET /api/cursos
router.get('/cursos', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM cursos ORDER BY id DESC');
    return res.json({ success:true, data:rows });
  } catch { return res.json({ success:true, data:[] }); }
});

// ── POST /api/cursos
router.post('/cursos', async (req, res) => {
  const { titulo, categoria, desc, precio_old, precio_new, horas, instructor, nivel, estado, img, badge } = req.body;
  if (!titulo) return res.status(400).json({ success:false, message:'Título requerido' });
  try {
    const [r] = await pool.query(
      'INSERT INTO cursos(titulo,categoria,descripcion,precio_old,precio_new,horas,instructor,nivel,estado,img,badge) VALUES(?,?,?,?,?,?,?,?,?,?,?)',
      [titulo, categoria, desc, precio_old, precio_new, horas, instructor, nivel, estado||'visible', img, badge]
    );
    return res.status(201).json({ success:true, id:r.insertId });
  } catch(err) { return res.status(500).json({ success:false, message:'Error interno' }); }
});

// ── PUT /api/cursos/:id
router.put('/cursos/:id', async (req, res) => {
  const { titulo, categoria, desc, precio_old, precio_new, horas, instructor, nivel, estado, img, badge } = req.body;
  try {
    await pool.query(
      'UPDATE cursos SET titulo=?,categoria=?,descripcion=?,precio_old=?,precio_new=?,horas=?,instructor=?,nivel=?,estado=?,img=?,badge=? WHERE id=?',
      [titulo, categoria, desc, precio_old, precio_new, horas, instructor, nivel, estado, img, badge, req.params.id]
    );
    return res.json({ success:true });
  } catch(err) { return res.status(500).json({ success:false, message:'Error interno' }); }
});

// ── DELETE /api/cursos/:id
router.delete('/cursos/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM cursos WHERE id=?', [req.params.id]);
    return res.json({ success:true });
  } catch { return res.status(500).json({ success:false, message:'Error interno' }); }
});

module.exports = router;
