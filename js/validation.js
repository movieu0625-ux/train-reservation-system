const V = {
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
  mobile: v => /^[6-9]\d{9}$/.test(v.trim()),
  name: v => /^[A-Za-z][A-Za-z .'-]{1,49}$/.test(v.trim()),
  strongPassword: v => v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v),
  setError(el, msg) {
    if (!el._err) { el._err = document.createElement("small"); el._err.className = "err"; el.insertAdjacentElement("afterend", el._err); }
    el._err.textContent = msg || ""; el.classList.toggle("invalid", !!msg); return !msg;
  },
  check(el, ok, msg) { return V.setError(el, ok ? "" : msg); },
  firstInvalid(root) { const e = root.querySelector(".invalid"); if (e) e.focus(); return !!e; }
};
