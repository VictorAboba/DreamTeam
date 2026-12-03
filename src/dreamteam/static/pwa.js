/* Register the origin-wide worker after the page is ready; the board keeps working when it is unavailable. */
(() => {
  if (!("serviceWorker" in navigator)) return;
  const register = () => navigator.serviceWorker.register("/sw.js", { scope: "/" })
    .catch((error) => console.warn("DreamTeam service worker registration failed", error));
  if (document.readyState === "complete") register();
  else globalThis.addEventListener("load", register, { once: true });
})();
