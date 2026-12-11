/* Shared helpers */
const App = (() => {
  const base = document.body.dataset.base || "";
  const pad = n => String(n).padStart(2, "0");
  const isoDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const url = (name, q) => base + (name === "index" ? "index.html" : `pages/${name}.html`) + (q ? "?" + new URLSearchParams(q) : "");
  const go = (name, q) => { location.href = url(name, q); };
  const params = () => Object.fromEntries(new URLSearchParams(location.search));
  const money = n => "₹" + Number(n).toLocaleString("en-IN");
  const today = () => isoDate(new Date());
  const addDays = (iso, n) => { const [y, m, d] = iso.split("-").map(Number); return isoDate(new Date(y, m - 1, d + n)); };
  const fmtDate = iso => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short", year: "numeric" }); };
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function toast(msg) {
    const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), 3500);
  }
  function modal(html) {
    closeModal();
    const m = document.createElement("div"); m.className = "modal-back"; m.id = "modal";
    m.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`; document.body.appendChild(m); return m;
  }
  function closeModal() { const m = document.getElementById("modal"); if (m) m.remove(); }
  function requireLogin(target) { // target is a path relative to the project root
    if (AuthService.currentUser()) return true;
    StorageService.sset("redirect", target); toast("Please log in to continue."); setTimeout(() => go("login"), 500); return false;
  }
  BookingService.init();
  if (document.body.dataset.auth === "1" && !AuthService.currentUser()) {
    StorageService.sset("redirect", "pages/" + location.pathname.split("/").pop() + location.search); location.replace(url("login"));
  }
  return { base, url, go, params, money, today, addDays, fmtDate, esc, toast, modal, closeModal, requireLogin };
})();
