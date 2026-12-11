/* Builds the common navigation bar and footer on every page. */
(function () {
  const key = document.body.dataset.page || "", user = AuthService.currentUser();
  const links = [["index", "Home"], ["find-train", "Find Train"], ["my-bookings", "Booking"], ["tickets", "Tickets"], ["about", "About"]];
  const active = k => key === k || (key === "booking" && k === "my-bookings");
  const nav = document.getElementById("navbar");
  if (nav) {
    nav.innerHTML = `<div class="container nav-in">
      <a class="brand" href="${App.url("index")}"><span class="logo">🚆</span>RailEase</a>
      <button class="burger" id="burger" aria-label="Toggle menu" aria-expanded="false">☰</button>
      <nav class="nav-links" id="navLinks">${links.map(([k, t]) => `<a href="${App.url(k)}" class="${active(k) ? "active" : ""}">${t}</a>`).join("")}</nav>
      <div class="nav-right" id="navRight">${user
        ? `<span class="hello">Hi, ${App.esc(user.name.split(" ")[0])}</span><button class="btn btn-light" id="logoutBtn">Logout</button>`
        : `<a class="btn btn-accent" href="${App.url("login")}">Login</a>`}</div></div>`;
    document.getElementById("burger").onclick = e => { const o = document.getElementById("navLinks").classList.toggle("open"); document.getElementById("navRight").classList.toggle("open", o); e.currentTarget.setAttribute("aria-expanded", o); };
    const lo = document.getElementById("logoutBtn"); if (lo) lo.onclick = () => { AuthService.logout(); App.go("index"); };
  }
  const f = document.getElementById("footer");
  if (f) f.innerHTML = `<div class="container"><b>RailEase</b> demo prototype. All trains, seats and fares are sample data and do not reflect Indian Railways or IRCTC. No real bookings or payments are made.</div>`;
})();
