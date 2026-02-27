// =============================================
//  auth.js — Gestión de sesión EduPrime
//  Incluir en TODAS las páginas protegidas
// =============================================

const Auth = (() => {
  const KEY = 'ep_session';

  function getSession() {
    try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; }
  }
  function setSession(user) {
    sessionStorage.setItem(KEY, JSON.stringify(user));
  }
  function clearSession() {
    sessionStorage.removeItem(KEY);
  }
  function isLoggedIn() { return !!getSession(); }
  function isAdmin()    { const s = getSession(); return s && s.rol === 'admin'; }

  // Redirige si no hay sesión usando replace() para bloquear "atrás"
  function requireLogin(redirect = 'index.html') {
    if (!isLoggedIn()) {
      window.location.replace(redirect);
      return false;
    }
    return true;
  }

  function requireAdmin(redirect = 'cursos.html') {
    if (!requireLogin()) return false;
    if (!isAdmin()) { window.location.replace(redirect); return false; }
    return true;
  }

  // Cierra sesión: borra datos y reemplaza historial para bloquear "atrás"
  function logout(redirect = 'index.html') {
    clearSession();
    // Llenamos el historial con la página pública para que "atrás" no lleve a zonas protegidas
    history.replaceState(null, '', redirect);
    window.location.replace(redirect);
  }

  // Llamar INMEDIATAMENTE en páginas protegidas (antes del DOMContentLoaded)
  // Agrega entradas al historial y escucha popstate para re-redirigir
  function lockBackButton() {
    // Añadir una entrada extra al historial
    history.pushState({ protected: true }, '', window.location.href);
    window.addEventListener('popstate', () => {
      if (!isLoggedIn()) {
        // Si alguien retrocede sin sesión, mandarlo al index
        window.location.replace('index.html');
      } else {
        // Re-push para que "atrás" siempre encuentre esta barrera
        history.pushState({ protected: true }, '', window.location.href);
      }
    });
  }

  function renderUserInfo() {
    const s = getSession();
    if (!s) return;
    document.querySelectorAll('[data-user-name]').forEach(el => el.textContent = s.nombre || s.email);
    document.querySelectorAll('[data-user-email]').forEach(el => el.textContent = s.email);
    document.querySelectorAll('[data-user-role]').forEach(el => el.textContent = s.rol === 'admin' ? 'Administrador' : 'Alumno');
    document.querySelectorAll('[data-user-avatar]').forEach(el => {
      el.textContent = (s.nombre || s.email).substring(0, 2).toUpperCase();
    });
    // Mostrar enlace admin si aplica
    document.querySelectorAll('[data-admin-only]').forEach(el => {
      el.style.display = s.rol === 'admin' ? '' : 'none';
    });
  }

  return { getSession, setSession, clearSession, isLoggedIn, isAdmin, requireLogin, requireAdmin, logout, lockBackButton, renderUserInfo };
})();
