// =========================================
//  main.js — EduPrime — Lógica Frontend
// =========================================

/* ── Utilidades ─────────────────────── */
function togglePass(id) {
  const inp = document.getElementById(id);
  if (inp) inp.type = inp.type === 'password' ? 'text' : 'password';
}

function showToast(msg, icon = '✅', duration = 3000) {
  const t = document.getElementById('toast');
  if (!t) return;
  const m = t.querySelector('.toast-msg');
  const i = t.querySelector('.toast-icon');
  if (m) m.textContent = msg;
  if (i) i.textContent = icon;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), duration);
}

function shake(el) {
  if (!el) return;
  el.style.animation = 'shake .4s ease';
  setTimeout(() => (el.style.animation = ''), 400);
}

function showError(el, msg) {
  if (!el) return;
  el.textContent = msg;
  el.style.display = 'block';
}
function hideError(el) { if (el) el.style.display = 'none'; }

function requireLoginRedirect(url) {
  if (typeof Auth !== 'undefined' && Auth.isLoggedIn()) {
    window.location.href = url;
  } else {
    // Abrir modal si existe, sino redirigir al index
    const modal = document.getElementById('loginModal');
    if (modal) {
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
    } else {
      window.location.href = 'index.html';
    }
  }
}

/* ── Partículas ─────────────────────── */
function initParticles() {
  const c = document.getElementById('particles');
  if (!c) return;
  for (let i = 0; i < 35; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.cssText = `left:${Math.random()*100}%;width:${Math.random()*4+1}px;height:${Math.random()*4+1}px;--dur:${Math.random()*8+5}s;--delay:${Math.random()*8}s;`;
    c.appendChild(p);
  }
}

/* ── Modal login (index.html) ─────────── */
function initModal() {
  const overlay  = document.getElementById('loginModal');
  const openBtn  = document.getElementById('openLoginModal');
  const closeBtn = document.getElementById('closeModal');
  if (!overlay) return;

  const open  = () => { overlay.classList.add('open'); document.body.style.overflow = 'hidden'; };
  const close = () => { overlay.classList.remove('open'); document.body.style.overflow = ''; };

  openBtn?.addEventListener('click', open);
  closeBtn?.addEventListener('click', close);
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  // Submit
  const form    = document.getElementById('modalLoginForm');
  const errDiv  = document.getElementById('loginError');
  const btn     = document.getElementById('modalLoginBtn');
  form?.addEventListener('submit', async e => {
    e.preventDefault();
    hideError(errDiv);
    const email = document.getElementById('m-email')?.value.trim();
    const pass  = document.getElementById('m-password')?.value;
    if (!email || !pass) { shake(form); return; }

    btn.disabled = true;
    btn.querySelector('span').textContent = 'Verificando…';

    try {
      const res  = await fetch('/api/login', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({email, password:pass}) });
      const data = await res.json();
      if (res.ok && data.success) {
        Auth.setSession(data.user);
        btn.querySelector('span').textContent = '¡Bienvenido! ✓';
        btn.style.background = 'linear-gradient(135deg,#2ecc71,#1a8a4a)';
        setTimeout(() => {
          window.location.replace(data.user.rol === 'admin' ? 'admin.html' : 'cursos.html');
        }, 700);
      } else {
        btn.disabled = false;
        btn.querySelector('span').textContent = 'Iniciar sesión';
        showError(errDiv, data.message || 'Credenciales incorrectas');
        shake(form);
      }
    } catch {
      btn.disabled = false;
      btn.querySelector('span').textContent = 'Iniciar sesión';
      showError(errDiv, 'No se pudo conectar con el servidor. Verifica que esté activo.');
    }
  });
}

/* ── Landing hero ─────────────────────── */
function initHeroCta() {
  const btn   = document.getElementById('heroCta');
  const input = document.getElementById('heroEmail');
  if (!btn || !input) return;

  btn.addEventListener('click', () => {
    const email = input.value.trim();
    if (!email || !email.includes('@')) {
      input.style.borderColor = 'rgba(239,68,68,.6)';
      input.focus();
      setTimeout(() => (input.style.borderColor = ''), 1500);
      return;
    }
    sessionStorage.setItem('prefill_email', email);
    window.location.href = 'register.html';
  });
  input.addEventListener('keydown', e => { if (e.key === 'Enter') btn.click(); });
}

/* ── Landing navbar scroll ──────────── */
function initLandingNav() {
  const nav = document.querySelector('.landing-nav');
  if (!nav) return;
  window.addEventListener('scroll', () => nav.classList.toggle('scrolled', window.scrollY > 60), {passive:true});
}

/* ── Register form ──────────────────── */
function initRegisterForm() {
  const form    = document.getElementById('registerForm');
  const passInp = document.getElementById('reg-password');
  const confInp = document.getElementById('confirm-password');
  const terms   = document.getElementById('terms');
  const btn     = document.getElementById('registerBtn');
  const errDiv  = document.getElementById('regError');
  if (!form) return;

  // Prefill email from hero
  const prefill = sessionStorage.getItem('prefill_email');
  if (prefill) {
    const ei = document.getElementById('reg-email');
    if (ei) { ei.value = prefill; sessionStorage.removeItem('prefill_email'); }
  }

  function validate() {
    const hasTerms = terms?.checked;
    const passOk   = passInp?.value.length >= 8;
    const match    = confInp?.value === passInp?.value && confInp?.value.length > 0;
    if (btn) btn.disabled = !(hasTerms && passOk && match);
    if (confInp && confInp.value.length > 0) {
      confInp.parentElement.querySelector('input').style.borderColor = match
        ? 'rgba(46,204,113,.5)' : 'rgba(231,76,60,.5)';
    }
  }

  passInp?.addEventListener('input', () => {
    const v = passInp.value;
    let score = 0;
    if (v.length >= 8) score++;
    if (/[A-Z]/.test(v)) score++;
    if (/[0-9]/.test(v)) score++;
    if (/[^A-Za-z0-9]/.test(v)) score++;
    const fill  = document.getElementById('strength-fill');
    const label = document.getElementById('strength-label');
    const colors = ['#e74c3c','#e67e22','#f1c40f','#2ecc71'];
    const labels = ['Muy débil','Débil','Buena','Fuerte'];
    const widths = ['25%','50%','75%','100%'];
    if (fill && v.length) { fill.style.width = widths[score-1]||'10%'; fill.style.background = colors[score-1]||'#333'; }
    if (label) label.textContent = v.length ? (labels[score-1]||'') : '';
    validate();
  });
  confInp?.addEventListener('input', validate);
  terms?.addEventListener('change', validate);

  form.addEventListener('submit', async e => {
    e.preventDefault();
    hideError(errDiv);
    const nombre   = document.getElementById('nombre')?.value.trim();
    const apellido = document.getElementById('apellido')?.value.trim();
    const email    = document.getElementById('reg-email')?.value.trim();
    const password = passInp?.value;
    if (!nombre || !email || !password) { shake(form); return; }

    if (btn) { btn.disabled = true; btn.querySelector('span').textContent = 'Registrando…'; }

    try {
      const res  = await fetch('/api/registro', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({nombre,apellido,email,password}) });
      const data = await res.json();
      if (res.ok && data.success) {
        if (btn) { btn.querySelector('span').textContent = '¡Cuenta creada! Redirigiendo…'; btn.style.background='linear-gradient(135deg,#2ecc71,#1a8a4a)'; }
        setTimeout(() => window.location.replace('index.html'), 1200);
      } else {
        if (btn) { btn.disabled = false; btn.querySelector('span').textContent = 'Crear mi cuenta'; }
        showError(errDiv, data.message || 'Error al registrarse');
        shake(form);
      }
    } catch {
      if (btn) { btn.disabled = false; btn.querySelector('span').textContent = 'Crear mi cuenta'; }
      showError(errDiv, 'No se pudo conectar con el servidor.');
    }
  });
}

/* ── Navbar (páginas protegidas) ─────── */
function initNavbar() {
  const nav = document.getElementById('navbar');
  if (!nav) return;
  window.addEventListener('scroll', () => nav.classList.toggle('scrolled', window.scrollY > 40), {passive:true});
}

/* ── User menu dropdown ─────────────── */
function initUserMenu() {
  const menu = document.getElementById('userMenu');
  const btn  = document.getElementById('userAvatarBtn');
  if (!menu || !btn) return;
  btn.addEventListener('click', e => { e.stopPropagation(); menu.classList.toggle('open'); });
  document.addEventListener('click', () => menu.classList.remove('open'));
}

/* ── Render user info in navbar ─────── */
function initUserInfo() {
  if (typeof Auth !== 'undefined') Auth.renderUserInfo();
}

/* ── Filtro de cursos ────────────────── */
function initCourseFilter() {
  const pills   = document.querySelectorAll('.cat-pill');
  const cards   = document.querySelectorAll('.course-card');
  const counter = document.getElementById('courseCount');
  if (!pills.length) return;

  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      pills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      const cat = pill.dataset.cat;
      let visible = 0;
      cards.forEach(card => {
        const match = cat === 'all' || card.dataset.cat === cat;
        card.classList.toggle('hidden', !match);
        if (match) visible++;
      });
      if (counter) counter.textContent = `${visible} ${visible===1?'curso':'cursos'}`;
    });
  });
}

/* ── Búsqueda ────────────────────────── */
function initSearch() {
  const inp = document.getElementById('searchInput');
  if (!inp) return;
  inp.addEventListener('input', () => {
    const q     = inp.value.toLowerCase().trim();
    const cards = document.querySelectorAll('.course-card');
    let visible = 0;
    cards.forEach(card => {
      const title = card.querySelector('.card-title')?.textContent.toLowerCase()||'';
      const desc  = card.querySelector('.card-desc')?.textContent.toLowerCase()||'';
      const cat   = card.querySelector('.card-category')?.textContent.toLowerCase()||'';
      const match = !q || title.includes(q)||desc.includes(q)||cat.includes(q);
      card.classList.toggle('hidden', !match);
      if (match) visible++;
    });
    const counter = document.getElementById('courseCount');
    if (counter) counter.textContent = `${visible} ${visible===1?'curso':'cursos'}`;
  });
}

/* ── Carrito ─────────────────────────── */
function initCart() {
  document.querySelectorAll('.btn-add-cart').forEach(btn => {
    btn.addEventListener('click', () => {
      const title = btn.closest('.course-card')?.querySelector('.card-title')?.textContent||'Curso';
      showToast(`"${title.substring(0,28)}…" agregado`, '🛒');
      btn.textContent = '✓ Agregado';
      btn.style.background = 'rgba(46,204,113,.15)';
      btn.style.color = '#2ecc71';
      btn.style.borderColor = 'rgba(46,204,113,.3)';
      setTimeout(() => {
        btn.textContent = 'Comprar';
        btn.style.background = btn.style.color = btn.style.borderColor = '';
      }, 2000);
    });
  });
}

/* ════════════════════════════════════════
   PANEL ADMIN
════════════════════════════════════════ */
function initAdmin() {
  if (!document.querySelector('.admin-page')) return;

  /* ── Tabs ── */
  const tabBtns = document.querySelectorAll('.asb-item[data-tab]');
  const tabs    = document.querySelectorAll('.admin-tab');
  const pageTitle = document.getElementById('pageTitle');
  const titles  = {dashboard:'Dashboard', usuarios:'Gestión de Usuarios', cursos:'Gestión de Cursos'};

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      tabs.forEach(t => t.classList.remove('active'));
      btn.classList.add('active');
      const tabId = btn.dataset.tab;
      document.getElementById(`tab-${tabId}`)?.classList.add('active');
      if (pageTitle) pageTitle.textContent = titles[tabId]||tabId;
      // Cerrar sidebar en mobile
      document.getElementById('adminSidebar')?.classList.remove('open');
    });
  });

  /* ── Sidebar toggle mobile ── */
  document.getElementById('sidebarToggle')?.addEventListener('click', () => {
    document.getElementById('adminSidebar')?.classList.toggle('open');
  });

  /* ── Cargar usuarios ── */
  loadUsers();

  /* ── Cargar cursos base en tabla ── */
  initStaticCourses();

  /* ── Búsqueda usuarios ── */
  document.getElementById('userSearch')?.addEventListener('input', function() {
    const q = this.value.toLowerCase();
    document.querySelectorAll('#usersTbody tr').forEach(tr => {
      const text = tr.textContent.toLowerCase();
      tr.style.display = !q || text.includes(q) ? '' : 'none';
    });
  });

  /* ── Filtro usuarios ── */
  document.getElementById('userFilter')?.addEventListener('change', function() {
    const v = this.value;
    document.querySelectorAll('#usersTbody tr[data-status]').forEach(tr => {
      const status = tr.dataset.status || '';
      const isNew  = tr.dataset.isnew === '1';
      let show = true;
      if (v === 'activo')     show = status === 'activo';
      if (v === 'suspendido') show = status === 'suspendido';
      if (v === 'nuevo')      show = isNew;
      tr.style.display = show ? '' : 'none';
    });
  });

  /* ── Búsqueda cursos ── */
  document.getElementById('courseSearch')?.addEventListener('input', function() {
    const q = this.value.toLowerCase();
    document.querySelectorAll('#coursesTbody tr').forEach(tr => {
      tr.style.display = !q || tr.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  });

  /* ── Botón agregar curso ── */
  document.getElementById('btnAddCourse')?.addEventListener('click', () => openCourseModal());

  /* ── Formulario curso ── */
  document.getElementById('courseForm')?.addEventListener('submit', saveCourse);
}

/* ── Cargar usuarios de API ── */
async function loadUsers() {
  const tbody   = document.getElementById('usersTbody');
  const stTot   = document.getElementById('st-usuarios');
  const stAct   = document.getElementById('st-activos');
  const stBan   = document.getElementById('st-baneados');
  const recent  = document.getElementById('recentUsers');
  if (!tbody) return;

  try {
    const res  = await fetch('/api/usuarios');
    const data = await res.json();
    if (!data.success || !data.data.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="table-loading">No hay usuarios registrados aún.</td></tr>';
      return;
    }

    const users = data.data;
    const now   = new Date();
    let activos = 0, baneados = 0;

    // Stats
    users.forEach(u => {
      if (u.activo) activos++; else baneados++;
    });
    if (stTot) stTot.textContent = users.length;
    if (stAct) stAct.textContent = activos;
    if (stBan) stBan.textContent = baneados;

    // Recent users (primeros 5)
    if (recent) {
      recent.innerHTML = users.slice(0,5).map(u => {
        const initials = ((u.nombre||'?')[0]+(u.apellido||'?')[0]).toUpperCase();
        const d = new Date(u.fecha_registro);
        return `<div class="dash-user-item">
          <div class="dui-avatar">${initials}</div>
          <div style="flex:1">
            <span class="dui-name">${u.nombre} ${u.apellido||''}</span>
            <span class="dui-email">${u.email}</span>
          </div>
          <span class="dui-date">${d.toLocaleDateString('es-MX')}</span>
        </div>`;
      }).join('');
    }

    // Tabla
    tbody.innerHTML = users.map(u => {
      const d      = new Date(u.fecha_registro);
      const isNew  = (now - d) < 7*24*60*60*1000;
      const status = u.activo ? 'activo' : 'suspendido';
      const statusBadge = u.activo
        ? `<span class="badge-status status-activo">Activo</span>${isNew ? ' <span class="badge-status status-nuevo">Nuevo</span>' : ''}`
        : '<span class="badge-status status-suspendido">Suspendido</span>';
      const initials = ((u.nombre||'?')[0]+(u.apellido||'?')[0]).toUpperCase();

      return `<tr data-uid="${u.id}" data-status="${status}" data-isnew="${isNew?'1':'0'}">
        <td><div style="display:flex;align-items:center;gap:.6rem"><div class="inst-avatar-fallback">${initials}</div><div><span style="font-weight:500">${u.nombre} ${u.apellido||''}</span></div></div></td>
        <td style="color:var(--text-mid)">${u.email}</td>
        <td><span class="badge-status ${u.rol==='admin'?'status-visible':'status-activo'}" style="${u.rol==='admin'?'':'background:rgba(255,255,255,.05);color:var(--text-mid);border-color:rgba(255,255,255,.1)'}">${u.rol==='admin'?'Admin':'Alumno'}</span></td>
        <td>${statusBadge}</td>
        <td style="color:var(--text-mid);font-size:.8rem">${d.toLocaleDateString('es-MX')}</td>
        <td class="td-actions">
          ${u.rol!=='admin' ? `<button class="btn-tbl-penalty" title="Penalizar" onclick="openPenaltyModal(${u.id},'${u.nombre} ${u.apellido||''}')">⚠️</button>` : ''}
          ${u.activo && u.rol!=='admin' ? `<button class="btn-tbl-del" title="Suspender" onclick="suspendUser(${u.id},this)">🚫</button>` : ''}
          ${!u.activo ? `<button class="btn-tbl-restore" title="Restaurar" onclick="restoreUser(${u.id},this)">✅</button>` : ''}
        </td>
      </tr>`;
    }).join('');
  } catch {
    if (tbody) tbody.innerHTML = '<tr><td colspan="6" class="table-loading">Error cargando usuarios. ¿Está el servidor activo?</td></tr>';
    ['st-usuarios','st-activos','st-baneados'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = '—';
    });
  }
}

/* ── Suspender usuario ── */
async function suspendUser(id, btn) {
  openConfirm('¿Suspender esta cuenta?', async () => {
    try {
      await fetch(`/api/usuarios/${id}/penalizar`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({tipo:'suspend',motivo:'Suspensión manual por admin'}) });
      showToast('Usuario suspendido', '🚫');
      loadUsers();
    } catch { showToast('Error al suspender', '❌'); }
  });
}

/* ── Restaurar usuario ── */
async function restoreUser(id, btn) {
  try {
    await fetch(`/api/usuarios/${id}/restaurar`, { method:'POST' });
    showToast('Cuenta restaurada', '✅');
    loadUsers();
  } catch { showToast('Error al restaurar', '❌'); }
}

/* ── Modal penalización ── */
let _penaltyUserId = null;
function openPenaltyModal(uid, name) {
  _penaltyUserId = uid;
  const el = document.getElementById('penaltyUserName');
  if (el) el.textContent = name;
  document.getElementById('penaltyModal')?.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closePenaltyModal() {
  document.getElementById('penaltyModal')?.classList.remove('open');
  document.body.style.overflow = '';
}
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('confirmPenalty')?.addEventListener('click', async () => {
    if (!_penaltyUserId) return;
    const tipo   = document.getElementById('penaltyType')?.value;
    const motivo = document.getElementById('penaltyReason')?.value;
    try {
      await fetch(`/api/usuarios/${_penaltyUserId}/penalizar`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({tipo,motivo}) });
      closePenaltyModal();
      showToast('Penalización aplicada', '⚠️');
      loadUsers();
    } catch { showToast('Error al penalizar', '❌'); }
  });
});

/* ── Modal curso ── */
function openCourseModal(data = null) {
  const title  = document.getElementById('courseModalTitle');
  const btnTxt = document.getElementById('courseFormBtnText');
  const form   = document.getElementById('courseForm');
  if (!form) return;
  form.reset();
  document.getElementById('courseId').value = '';
  // Reset image preview
  const prevWrap = document.getElementById('cf-img-wrap');
  if (prevWrap) prevWrap.style.display = 'none';
  if (title) title.textContent = data ? 'Editar curso' : 'Agregar curso';
  if (btnTxt) btnTxt.textContent = data ? 'Guardar cambios' : 'Guardar curso';

  if (data) {
    document.getElementById('courseId').value      = data.id || '';
    document.getElementById('cf-titulo').value     = data.titulo     || '';
    document.getElementById('cf-categoria').value  = data.categoria  || 'programacion';
    document.getElementById('cf-desc').value       = data.desc       || data.descripcion || '';
    document.getElementById('cf-precio-old').value = data.precio_old || data.precioOld   || '';
    document.getElementById('cf-precio').value     = data.precio_new || data.precio      || '';
    document.getElementById('cf-horas').value      = data.horas      || '';
    document.getElementById('cf-instructor').value = data.instructor  || '';
    document.getElementById('cf-nivel').value      = data.nivel      || 'basic';
    document.getElementById('cf-badge').value      = data.badge      || '';
    document.getElementById('cf-img').value        = data.img        || '';
    document.getElementById('cf-estado').value     = data.estado     || 'visible';
    // Show image preview inside modal
    if (data.img) previewCourseImg(data.img);
  }
  document.getElementById('courseModal')?.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeCourseModal() {
  document.getElementById('courseModal')?.classList.remove('open');
  document.body.style.overflow = '';
}

async function saveCourse(e) {
  e.preventDefault();
  const id      = document.getElementById('courseId').value.trim();
  const payload = {
    titulo:     document.getElementById('cf-titulo').value.trim(),
    categoria:  document.getElementById('cf-categoria').value,
    desc:       document.getElementById('cf-desc').value.trim(),
    precio_old: document.getElementById('cf-precio-old').value.trim(),
    precio_new: document.getElementById('cf-precio').value.trim(),
    horas:      document.getElementById('cf-horas').value.trim(),
    instructor: document.getElementById('cf-instructor').value.trim(),
    nivel:      document.getElementById('cf-nivel').value,
    badge:      document.getElementById('cf-badge').value,
    img:        document.getElementById('cf-img').value.trim(),
    estado:     document.getElementById('cf-estado').value,
  };

  if (!payload.titulo) { showToast('El título es obligatorio', '❌'); return; }

  // Actualizar UI SIEMPRE (con o sin backend activo)
  const uiId = id || String(Date.now());
  closeCourseModal();

  if (id) {
    updateCourseRow(id, payload);
    showToast('Curso actualizado ✓', '📚');
  } else {
    addCourseRow(payload, uiId);
    showToast('Curso agregado ✓', '📚');
  }

  // Sincronizar con backend en segundo plano (no bloquea la UI)
  try {
    const url    = id ? `/api/cursos/${id}` : '/api/cursos';
    const method = id ? 'PUT' : 'POST';
    await fetch(url, { method, headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload) });
  } catch { /* backend opcional */ }
}

function buildCourseRowHTML(d, id) {
  const levelMap = {basic:'Básico', inter:'Intermedio', adv:'Avanzado'};
  const imgHTML  = d.img
    ? `<img src="${d.img}" alt="" style="width:44px;height:30px;object-fit:cover;border-radius:4px;margin-right:8px;vertical-align:middle;border:1px solid rgba(255,255,255,.1)" onerror="this.style.display='none'">`
    : `<span style="font-size:1.2rem;margin-right:8px">${getCatIcon(d.categoria)}</span>`;
  const isVisible = (d.estado !== 'oculto');
  return `
    <td><div style="display:flex;align-items:center">${imgHTML}<strong>${d.titulo}</strong></div></td>
    <td>${d.categoria}</td>
    <td>$${d.precio_new}</td>
    <td>${levelMap[d.nivel]||d.nivel}</td>
    <td><span class="badge-status ${isVisible?'status-visible':'status-hidden'}">${isVisible?'Visible':'Oculto'}</span></td>
    <td class="td-actions">
      <button class="btn-tbl-edit" onclick="editCourse('${id}')">✏️</button>
      <button class="btn-tbl-toggle" onclick="toggleCourse(this)">👁️</button>
      <button class="btn-tbl-del" onclick="deleteCourseRow(this)">🗑️</button>
    </td>`;
}

function getCatIcon(cat) {
  const icons = {programacion:'💻', diseno:'🎨', marketing:'📈', negocios:'💰', datos:'🤖', fotografia:'📷'};
  return icons[cat] || '📚';
}
/* ── Preview de imagen en modal curso ── */
function previewCourseImg(url) {
  const wrap = document.getElementById('cf-img-wrap');
  const prev = document.getElementById('cf-img-preview');
  if (!wrap || !prev) return;
  if (url && url.length > 4) {
    prev.src = url;
    wrap.style.display = 'block';
    prev.onerror = () => { wrap.style.display = 'none'; };
    prev.onload  = () => { wrap.style.display = 'block'; };
  } else {
    wrap.style.display = 'none';
    prev.src = '';
  }
}

/* ── Cursos base para tabla admin ── */
const STATIC_COURSES = [
  { id:'1', titulo:'JavaScript Moderno: De cero a experto',   categoria:'programacion', precio_new:'499', precio_old:'899', nivel:'inter', instructor:'Jorge López',   img:'assets/img/curso-javascript.jpg',    desc:'Domina ES6+, async/await, módulos y las mejores prácticas del desarrollo web moderno.', horas:'48', badge:'hot', estado:'visible' },
  { id:'2', titulo:'Diseño UI/UX con Figma: Curso completo',   categoria:'diseno',       precio_new:'399', precio_old:'749', nivel:'basic', instructor:'María Rodríguez', img:'assets/img/curso-figma.jpg',       desc:'Crea interfaces modernas y prototipos interactivos.', horas:'32', badge:'new', estado:'visible' },
  { id:'3', titulo:'Python para Data Science e IA',           categoria:'datos',        precio_new:'649', precio_old:'1199', nivel:'adv', instructor:'Andrés Castro',   img:'assets/img/curso-python-data.jpg',  desc:'Pandas, NumPy, Scikit-learn, TensorFlow y visualización.', horas:'65', badge:'hot', estado:'visible' },
  { id:'4', titulo:'React + TypeScript: Aplicaciones Pro',    categoria:'programacion', precio_new:'549', precio_old:'999', nivel:'inter', instructor:'Laura Pérez',    img:'assets/img/curso-react.jpg',        desc:'Hooks avanzados, Context, Redux Toolkit, Testing.', horas:'42', badge:'',    estado:'visible' },
  { id:'5', titulo:'Marketing Digital: Estrategias que Convierten', categoria:'marketing', precio_new:'299', precio_old:'699', nivel:'basic', instructor:'Sofía Vargas', img:'assets/img/curso-marketing.jpg',  desc:'SEO, Google Ads, redes sociales, email marketing.', horas:'28', badge:'sale', estado:'visible' },
  { id:'6', titulo:'Emprendimiento Real',                     categoria:'negocios',     precio_new:'449', precio_old:'799', nivel:'inter', instructor:'Roberto Méndez', img:'assets/img/curso-emprendimiento.jpg', desc:'Validación de ideas, modelo de negocio, pitch.', horas:'22', badge:'',    estado:'visible' },
  { id:'7', titulo:'Node.js & Express: APIs REST',            categoria:'programacion', precio_new:'499', precio_old:'899', nivel:'inter', instructor:'Carlos Gutiérrez', img:'assets/img/curso-nodejs.jpg',    desc:'Crea backends robustos con JWT y bases de datos.', horas:'38', badge:'',    estado:'visible' },
  { id:'8', titulo:'Fotografía Profesional',                  categoria:'fotografia',   precio_new:'349', precio_old:'699', nivel:'basic', instructor:'Isabella Torres', img:'assets/img/curso-fotografia.jpg',  desc:'Composición, iluminación, edición en Lightroom.', horas:'24', badge:'new', estado:'visible' },
  { id:'9', titulo:'SQL y Bases de Datos: De Cero a DBA',     categoria:'datos',        precio_new:'399', precio_old:'799', nivel:'basic', instructor:'Miguel Herrera',  img:'assets/img/curso-sql.jpg',         desc:'MySQL, PostgreSQL, optimización de queries.', horas:'35', badge:'',    estado:'visible' },
  { id:'10', titulo:'Adobe Illustrator: Diseño Vectorial',    categoria:'diseno',       precio_new:'279', precio_old:'649', nivel:'basic', instructor:'Paula Navarro',  img:'assets/img/curso-illustrator.jpg', desc:'Logo design, tipografía, branding vectorial.', horas:'20', badge:'sale', estado:'visible' },
  { id:'11', titulo:'Finanzas Personales e Inversión',        categoria:'negocios',     precio_new:'249', precio_old:'599', nivel:'basic', instructor:'Elena Ortega',   img:'assets/img/curso-finanzas.jpg',     desc:'Presupuesto, ahorro, fondos, bolsa de valores.', horas:'18', badge:'',    estado:'visible' },
  { id:'12', titulo:'Flutter & Dart: Apps iOS y Android',     categoria:'programacion', precio_new:'549', precio_old:'999', nivel:'inter', instructor:'Daniel Jiménez', img:'assets/img/curso-flutter.jpg',      desc:'Apps nativas multiplataforma con animaciones.', horas:'44', badge:'hot', estado:'visible' },
];

function initStaticCourses() {
  const tbody = document.getElementById('coursesTbody');
  if (!tbody || tbody.children.length > 0) return; // ya tiene filas
  STATIC_COURSES.forEach(c => addCourseRow(c, c.id));
}

function addCourseRow(d, id) {
  const tbody = document.getElementById('coursesTbody');
  if (!tbody) return;
  const tr = document.createElement('tr');
  tr.dataset.id      = String(id);
  tr.dataset.visible = d.estado !== 'oculto' ? 'true' : 'false';
  // Store full data on the row for editing later
  tr.dataset.payload = JSON.stringify(d);
  tr.innerHTML = buildCourseRowHTML(d, id);
  tbody.appendChild(tr);
  // Animate in
  tr.style.opacity = '0';
  tr.style.transform = 'translateY(8px)';
  requestAnimationFrame(() => {
    tr.style.transition = 'opacity .3s ease, transform .3s ease';
    tr.style.opacity = '1';
    tr.style.transform = 'translateY(0)';
  });
}

function updateCourseRow(id, d) {
  const tr = document.querySelector(`#coursesTbody tr[data-id="${id}"]`);
  if (!tr) { addCourseRow(d, id); return; }
  tr.dataset.visible = d.estado !== 'oculto' ? 'true' : 'false';
  tr.dataset.payload = JSON.stringify(d);
  tr.innerHTML = buildCourseRowHTML(d, id);
}

/* ── Editar curso ── */
function editCourse(id) {
  const tr = document.querySelector(`#coursesTbody tr[data-id="${id}"]`);
  if (!tr) { openCourseModal(); return; }
  
  // Intentar leer datos del payload guardado en el data attribute
  let d = {};
  try { d = JSON.parse(tr.dataset.payload || '{}'); } catch {}
  
  // Fallback: leer de las celdas
  if (!d.titulo) {
    const cells = tr.querySelectorAll('td');
    const levelTxt = cells[3]?.textContent.trim();
    d = {
      titulo:    cells[0]?.querySelector('strong')?.textContent.trim() || cells[0]?.textContent.trim(),
      categoria: cells[1]?.textContent.trim(),
      precio_new: cells[2]?.textContent.replace('$','').trim(),
      nivel:     levelTxt==='Básico'?'basic': levelTxt==='Avanzado'?'adv':'inter',
      estado:    tr.dataset.visible==='true'?'visible':'oculto',
    };
  }
  
  openCourseModal({ id, ...d });
}

/* ── Toggle visibilidad curso ── */
function toggleCourse(btn) {
  const tr      = btn.closest('tr');
  const visible = tr.dataset.visible === 'true';
  tr.dataset.visible = visible ? 'false' : 'true';
  const badge = tr.querySelector('.badge-status');
  if (badge) {
    badge.className = `badge-status ${visible?'status-hidden':'status-visible'}`;
    badge.textContent = visible ? 'Oculto' : 'Visible';
  }
  showToast(visible ? 'Curso ocultado' : 'Curso visible', visible ? '👁️' : '✅');
  // También intentar en backend
  const id = tr.dataset.id;
  if (id) fetch(`/api/cursos/${id}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify({estado: visible?'oculto':'visible'}) }).catch(()=>{});
}

/* ── Eliminar fila de curso ── */
function deleteCourseRow(btn) {
  const tr = btn.closest('tr');
  openConfirm('¿Eliminar este curso?', async () => {
    const id = tr.dataset.id;
    try { if (id) await fetch(`/api/cursos/${id}`, {method:'DELETE'}); } catch {}
    tr.remove();
    showToast('Curso eliminado', '🗑️');
  });
}

/* ── Confirm modal ── */
let _confirmCb = null;
function openConfirm(msg, cb) {
  _confirmCb = cb;
  const el = document.getElementById('confirmMsg');
  if (el) el.textContent = msg;
  document.getElementById('confirmModal')?.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeConfirm() {
  document.getElementById('confirmModal')?.classList.remove('open');
  document.body.style.overflow = '';
  _confirmCb = null;
}
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('confirmOkBtn')?.addEventListener('click', () => {
    closeConfirm();
    if (typeof _confirmCb === 'function') _confirmCb();
  });
});

/* ── Cerrar modales al click fuera ── */
['penaltyModal','courseModal','confirmModal'].forEach(id => {
  document.addEventListener('DOMContentLoaded', () => {
    const el = document.getElementById(id);
    el?.addEventListener('click', e => { if (e.target === el) { el.classList.remove('open'); document.body.style.overflow=''; } });
  });
});

/* ── INIT ─────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  initModal();
  initHeroCta();
  initLandingNav();
  initRegisterForm();
  initNavbar();
  initUserMenu();
  initUserInfo();
  initCourseFilter();
  initSearch();
  initCart();
  initAdmin();
});
