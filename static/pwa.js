/* Freelo Chess progressive enhancement: keep the normal website working. */
(() => {
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol !== 'https:' &&
      location.hostname !== 'localhost' &&
      location.hostname !== '127.0.0.1') return;

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', {scope: '/'})
      .catch(error => console.warn('Freelo Chess offline fallback unavailable:', error));
  });
})();
