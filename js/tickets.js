(async function () {
  const box = document.getElementById("ticketArea"), sw = document.getElementById("ticketSelect");
  const list = await BookingService.getMyBookings();
  if (!list.length) { box.innerHTML = `<div class="empty"><h3>No tickets yet</h3><p>Book a demo train to see your e-ticket here.</p><a class="btn btn-primary" href="${App.url("find-train")}">Find Train</a></div>`; document.getElementById("ticketTools").hidden = true; return; }
  function qr(seed) { // decorative pseudo-QR (not scannable)
    let h = 2166136261; for (const c of seed) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    const n = 21, cells = []; let x = h >>> 0;
    const fp = (r, c) => [[0, 0], [0, 14], [14, 0]].some(([a, b]) => r >= a && r < a + 7 && c >= b && c < b + 7 && (r === a || r === a + 6 || c === b || c === b + 6 || (r >= a + 2 && r <= a + 4 && c >= b + 2 && c <= b + 4)));
    const inFp = (r, c) => [[0, 0], [0, 14], [14, 0]].some(([a, b]) => r >= a - 1 && r < a + 8 && c >= b - 1 && c < b + 8);
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; if (fp(r, c) || (!inFp(r, c) && x >>> 28 > 7)) cells.push(`<rect x="${c}" y="${r}" width="1" height="1"/>`); }
    return `<svg viewBox="0 0 21 21" class="qr" role="img" aria-label="Decorative code, not scannable">${cells.join("")}</svg>`;
  }
  async function show(id) {
    const b = await BookingService.getTicketDetails(id), f = TrainService.station(b.from), t = TrainService.station(b.to);
    const fare = BookingService.calcFare(TrainService.trip(b.trainNo, b.from, b.to, b.date).fares[b.cls], b.passengers.length);
    box.innerHTML = `<article class="ticket">
      <header class="tk-head"><div><b>RailEase</b><small>Electronic reservation slip · DEMONSTRATION TICKET</small></div><span class="badge ${b.status.toLowerCase()}">${b.status}</span></header>
      <div class="tk-ids"><div><small>PNR (demo)</small><b>${b.pnr}</b></div><div><small>Booking ID</small><b>${b.id}</b></div><div><small>Class</small><b>${b.cls}</b></div></div>
      <div class="tk-route"><div><small>From</small><b>${App.esc(f.name)}</b><span>${b.dep}</span></div><div class="tk-train"><b>${b.trainNo}</b><span>${App.esc(b.trainName)}</span><i></i></div>
        <div><small>To</small><b>${App.esc(t.name)}</b><span>${b.arr}${b.arrDay ? ` (+${b.arrDay})` : ""}</span></div></div>
      <div class="tk-date"><small>Journey date</small><b>${App.fmtDate(b.date)}</b></div>
      <table class="tk-table"><thead><tr><th>#</th><th>Passenger</th><th>Age</th><th>Gender</th><th>Coach</th><th>Seat</th></tr></thead><tbody>
        ${b.passengers.map((p, i) => { const [co, se] = p.seat.split("-"); return `<tr><td>${i + 1}</td><td>${App.esc(p.name)}</td><td>${p.age}</td><td>${p.gender}</td><td>${co}</td><td>${se}</td></tr>`; }).join("")}</tbody></table>
      <div class="tk-foot"><div class="tk-fare"><small>Total fare (demo)</small><b>${App.money(b.amount)}</b><span>Base ${App.money(fare.base)} + demo charges</span></div>${qr(b.pnr)}</div>
      <p class="tk-note">This is a sample ticket created for demonstration. It is not valid for travel.</p></article>`;
    sw.value = id;
  }
  sw.innerHTML = list.map(b => `<option value="${b.id}">${b.id} · ${App.esc(b.trainName)} · ${App.fmtDate(b.date)}</option>`).join("");
  sw.onchange = () => show(sw.value);
  document.getElementById("printBtn").onclick = () => window.print();
  document.getElementById("pdfBtn").onclick = () => { App.toast("In the print window, choose 'Save as PDF' as the destination."); setTimeout(() => window.print(), 600); };
  const id = App.params().id; show(list.some(b => b.id === id) ? id : list[0].id);
})();
