/* Login / Register / Forgot password (MOCK, not secure) */
(function () {
  document.querySelectorAll("[data-toggle-pw]").forEach(b => b.addEventListener("click", () => {
    const i = document.getElementById(b.dataset.togglePw), show = i.type === "password"; i.type = show ? "text" : "password"; b.textContent = show ? "Hide" : "Show"; b.setAttribute("aria-pressed", show);
  }));
  const done = () => { const r = StorageService.sget("redirect"); StorageService.sremove("redirect"); location.href = App.base + (r || "index.html"); };
  const $ = id => document.getElementById(id), msg = (t, ok) => { const m = $("formMsg"); if (m) { m.textContent = t; m.className = "notice " + (ok ? "ok" : "warn"); m.hidden = false; } };

  const lf = $("loginForm");
  if (lf) {
    const remembered = StorageService.get("remember"); if (remembered) { $("email").value = remembered; $("remember").checked = true; }
    lf.addEventListener("submit", async e => {
      e.preventDefault();
      const r = [V.check($("email"), V.email($("email").value), "Enter a valid email address."), V.check($("password"), $("password").value.length >= 6, "Password must be at least 6 characters.")];
      if (r.includes(false)) return;
      try { await AuthService.loginUser({ email: $("email").value.trim(), password: $("password").value });
        if ($("remember").checked) StorageService.set("remember", $("email").value.trim()); else StorageService.remove("remember"); done(); }
      catch (err) { msg(err.message, false); }
    });
  }
  const rf = $("registerForm");
  if (rf) rf.addEventListener("submit", async e => {
    e.preventDefault();
    const r = [V.check($("name"), V.name($("name").value), "Enter your full name."), V.check($("email"), V.email($("email").value), "Enter a valid email address."),
      V.check($("mobile"), V.mobile($("mobile").value), "Enter a 10-digit Indian mobile number."),
      V.check($("password"), V.strongPassword($("password").value), "Use 8+ characters with letters and numbers."),
      V.check($("confirm"), $("confirm").value === $("password").value && !!$("confirm").value, "Passwords do not match.")];
    if (r.includes(false)) return;
    try { await AuthService.registerUser({ name: $("name").value.trim(), email: $("email").value.trim(), mobile: $("mobile").value.trim() }); done(); }
    catch (err) { msg(err.message, false); }
  });
  const ff = $("forgotForm");
  if (ff) ff.addEventListener("submit", async e => {
    e.preventDefault(); if (!V.check($("email"), V.email($("email").value), "Enter a valid email address.")) return;
    await AuthService.forgotPassword({ email: $("email").value.trim() });
    msg("Demo only: no email was sent. In the real system a reset link would be emailed to " + $("email").value.trim() + ".", true);
  });
})();
