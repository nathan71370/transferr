// Registers the service worker, scoped to the base URL of the app.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register(new URL('sw.js', document.baseURI).href).catch(function () {});
  });
}
