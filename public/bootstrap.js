// Remove only obsolete order data and staff state from this origin.
// No remote service is contacted; unrelated storage, cart and theme are kept.
(function () {
  const obsolete = [
    'cheburoom_orders_log', 'cheburoom_active_order', 'cheburoom_outbox_queue_v2',
    'cheburoom_admin_hash_v1', 'cheburoom_admin_auth_v1', 'cheburoom_admin_lockout_until',
    'cheburoom_admin_failed_attempts', 'cheburoom_cloud_store_id', 'cheburoom_firebase_config',
    'cheburoom_deleted_orders', 'cheburoom_orders_cleared_at', 'cheburoom_last_order_ts'
  ];
  try {
    obsolete.forEach(key => localStorage.removeItem(key));
  } catch {}
  try {
    sessionStorage.removeItem('cheburoom_admin_session_token');
  } catch {}
})();

(function() {
  try {
    var saved = localStorage.getItem('cheburoom_theme');
    var isDark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}

  // Deter casual image right-click saving
  document.addEventListener('contextmenu', function(e) {
    if (e.target && e.target.tagName === 'IMG') {
      e.preventDefault();
    }
  });
})();
