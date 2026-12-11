/* Booking page controller */
(async function () {
  const $ = id => document.getElementById(id), sel = StorageService.sget("selection");
  if (!sel) { App.toast("Select a train first."); setTimeout(() => App.go("find-train"), 900); return; }
  const ORDER = ["SL", "3A", "2A", "1A", "CC", "2S"], MAX = DB.seatConfig.maxSeats;
  const st = { trip: null, cls: sel.cls, cfg: null, seats: [], selected: [], pax: {} };
  try { st.trip = await TrainService.getTrainDetails(sel.trainNo, sel.from, sel.to, sel.date); }
  catch (e) { App.toast(e.message); setTimeout(() => App.go("find-train"), 1200); return; }
  if (!st.cls || !st.trip.classes.includes(st.cls)) st.cls = st.trip.classes[0];
  const t = st.trip, user = AuthService.currentUser() || {};
  $("email").value = user.email || ""; $("mobile").value = user.mobile || "";

  $("tripInfo").innerHTML = `<div class="trip-grid">
    <div><small>Train</small><b>${t.no} · ${App.esc(t.name)}</b></div>
    <div><small>Journey date</small><b>${App.fmtDate(t.date)}</b></div>
    <div><small>From</small><b>${App.esc(t.fromName)}</b></div><div><small>To</small><b>${App.esc(t.toName)}</b></div>
    <div><small>Departure</small><b>${t.dep}</b></div><div><small>Arrival</small><b>${t.arr}${t.arrDay ? ` (+${t.arrDay} day)` : ""}</b></div></div>`;

  function tabs() {
    $("classTabs").innerHTML = ORDER.map(c => { const ok = t.classes.includes(c);
      return `<button type="button" class="tab ${c === st.cls ? "active" : ""}" data-cls="${c}" ${ok ? "" : "disabled title=\"Not available on this train\""}>${c}<small>${ok ? App.money(t.fares[c]) : "n/a"}</small></button>`; }).join("");
  }
  $("classTabs").onclick = e => { const b = e.target.closest(".tab"); if (b && !b.disabled && b.dataset.cls !== st.cls) { st.cls = b.dataset.cls; tabs(); load(); } };

  async function load() {
    const r = await TrainService.getAvailableSeats(t.no, t.date, st.cls);
    st.seats = r.seats; st.cfg = r.config; st.selected = []; st.pax = {}; draw(true);
  }
  function toggle(label) {
    try { st.selected = BookingService.selectSeats(st.selected, label, MAX); } catch (e) { App.toast(e.message); return; }
    draw(true);
  }
  function draw(rebuildPax) {
    $("coachTitle").textContent = `${st.cfg.label} · Coach ${st.cfg.prefix} · ${st.seats.filter(s => s.status === "available").length} seats available`;
    SeatSelector.render($("seatGrid"), st.seats, st.cfg, st.selected, toggle);
    $("selectedSeats").innerHTML = st.selected.length ? `Selected seats: <b>${st.selected.join(", ")}</b>` : "No seats selected yet. Tap a green seat.";
    $("paxCount").textContent = st.selected.length;
    if (rebuildPax) paxRows();
    fare();
  }
  function paxRows() {
    $("paxList").innerHTML = st.selected.length ? st.selected.map((s, i) => { const p = st.pax[s] || {};
      return `<div class="pax-row" data-seat="${s}"><h4>Passenger ${i + 1} · Seat ${s}</h4><div class="grid3">
        <div class="field"><label>Full name</label><input class="p-name" value="${App.esc(p.name || "")}" autocomplete="name"></div>
        <div class="field"><label>Age</label><input class="p-age" type="number" min="1" max="120" value="${App.esc(p.age || "")}"></div>
        <div class="field"><label>Gender</label><select class="p-gender">${["", "Male", "Female", "Other"].map(g => `<option value="${g}" ${p.gender === g ? "selected" : ""}>${g || "Select"}</option>`).join("")}</select></div></div></div>`; }).join("")
      : `<p class="muted">Passenger forms appear here for each selected seat.</p>`;
  }
  $("paxList").addEventListener("input", e => { const r = e.target.closest(".pax-row"); if (!r) return;
    st.pax[r.dataset.seat] = { name: r.querySelector(".p-name").value, age: r.querySelector(".p-age").value, gender: r.querySelector(".p-gender").value }; });
  function fare() {
    const f = BookingService.calcFare(t.fares[st.cls], st.selected.length), n = st.selected.length;
    $("fareBox").innerHTML = `<div class="fare-row"><span>Base fare (${n} × ${App.money(t.fares[st.cls])})</span><b>${App.money(f.base)}</b></div>
      <div class="fare-row"><span>Reservation charge (demo)</span><b>${App.money(f.reservation)}</b></div>
      <div class="fare-row"><span>GST 5% (demo)</span><b>${App.money(f.gst)}</b></div>
      <div class="fare-row"><span>Service charge (demo)</span><b>${App.money(f.service)}</b></div>
      <div class="fare-row total"><span>Total amount</span><b>${App.money(f.total)}</b></div>`;
    return f;
  }
  function collect() {
    const rows = [...document.querySelectorAll(".pax-row")], res = [];
    rows.forEach(r => { const n = r.querySelector(".p-name"), a = r.querySelector(".p-age"), g = r.querySelector(".p-gender");
      V.check(n, V.name(n.value), "Enter the passenger's full name."); V.check(a, +a.value >= 1 && +a.value <= 120, "Enter an age between 1 and 120."); V.check(g, !!g.value, "Select a gender.");
      res.push({ name: n.value.trim(), age: +a.value, gender: g.value, seat: r.dataset.seat }); });
    V.check($("email"), V.email($("email").value), "Enter a valid email address.");
    V.check($("mobile"), V.mobile($("mobile").value), "Enter a 10-digit Indian mobile number.");
    return res;
  }
  $("cancelBtn").onclick = () => { if (confirm("Cancel this booking and go back to train search?")) { StorageService.sremove("selection"); App.go("find-train", { from: t.from, to: t.to, date: t.date }); } };
  $("payBtn").onclick = () => {
    if (!st.selected.length) { App.toast("Select at least one seat."); return; }
    const pax = collect(); if (V.firstInvalid(document.getElementById("bookingArea"))) { App.toast("Please fix the highlighted fields."); return; }
    const f = fare(), m = App.modal(`<h2>Simulated payment</h2>
      <p class="notice warn"><b>DEMO ONLY.</b> This is not a real payment gateway. No money is charged and no card or UPI details are collected.</p>
      <div class="fare-row total"><span>Amount (simulated)</span><b>${App.money(f.total)}</b></div>
      <div class="btn-row"><button class="btn btn-ghost" id="pClose">Back</button><button class="btn btn-danger" id="pFail">Simulate failure</button><button class="btn btn-primary" id="pOk">Simulate successful payment</button></div>`);
    m.querySelector("#pClose").onclick = App.closeModal;
    m.querySelector("#pFail").onclick = () => { App.closeModal(); App.toast("Simulated payment failed. Your seats are not booked."); };
    m.querySelector("#pOk").onclick = async () => {
      try { const b = await BookingService.createBooking({ trainNo: t.no, from: t.from, to: t.to, date: t.date, cls: st.cls, passengers: pax, email: $("email").value.trim(), mobile: $("mobile").value.trim() });
        StorageService.sremove("selection"); App.go("tickets", { id: b.id }); }
      catch (e) { App.closeModal(); App.toast(e.message); load(); }
    };
  };
  tabs(); await load();
})();
