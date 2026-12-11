(async function () {
  const box = document.getElementById("bookingList");
  async function render() {
    const list = await BookingService.getMyBookings();
    if (!list.length) { box.innerHTML = `<div class="empty"><h3>No bookings yet</h3><p>Find a train to make your first demo booking.</p><a class="btn btn-primary" href="${App.url("find-train")}">Find Train</a></div>`; return; }
    box.innerHTML = list.map(b => `<article class="booking-card" data-id="${b.id}">
      <div class="bc-top"><div><h3>${b.trainNo} · ${App.esc(b.trainName)}</h3><small>${App.esc(TrainService.station(b.from).name)} to ${App.esc(TrainService.station(b.to).name)}</small></div><span class="badge ${b.status.toLowerCase()}">${b.status}</span></div>
      <dl class="bc-grid"><div><dt>Booking ID</dt><dd>${b.id}</dd></div><div><dt>PNR (placeholder)</dt><dd>${b.pnr}</dd></div><div><dt>Journey date</dt><dd>${App.fmtDate(b.date)}</dd></div>
        <div><dt>Class</dt><dd>${b.cls}</dd></div><div><dt>Passengers</dt><dd>${b.passengers.length}</dd></div><div><dt>Amount</dt><dd>${App.money(b.amount)}</dd></div></dl>
      <div class="btn-row"><button class="btn btn-secondary" data-act="view">View Details</button><button class="btn btn-danger" data-act="cancel" ${b.status === "Cancelled" ? "disabled" : ""}>Cancel Booking</button></div></article>`).join("");
  }
  box.addEventListener("click", async e => {
    const btn = e.target.closest("[data-act]"); if (!btn) return; const id = btn.closest(".booking-card").dataset.id;
    if (btn.dataset.act === "view") App.go("tickets", { id });
    else if (confirm("Cancel this demo booking? Its status will change to Cancelled.")) {
      try { await BookingService.cancelBooking(id); App.toast("Booking cancelled (demo)."); render(); } catch (err) { App.toast(err.message); }
    }
  });
  render();
})();
