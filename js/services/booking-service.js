/* BOOKING SERVICE (demo, localStorage). Each async function is an API integration point. */
const BookingService = (() => {
  const K = "bookings";
  const iso = n => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const all = () => StorageService.get(K, []);

  function calcFare(unit, n) {
    const base = unit * n, reservation = 40 * n, gst = Math.round(base * 0.05), service = n ? 20 : 0;
    return { base, reservation, gst, service, total: base + reservation + gst + service };
  }
  function init() { // seeds sample bookings once
    if (StorageService.get(K) !== null) return;
    const mk = (id, pnr, no, from, to, off, cls, pax, status) => {
      const t = TrainService.trip(no, from, to, iso(off));
      return { id, pnr, trainNo: no, trainName: t.name, from, to, date: t.date, dep: t.dep, arr: t.arr, arrDay: t.arrDay, cls, passengers: pax,
        email: "demo@example.com", mobile: "9876543210", amount: calcFare(t.fares[cls], pax.length).total, status, createdAt: new Date().toISOString() };
    };
    StorageService.set(K, [
      mk("BK10000001", "DEMO0000000001", "11007", "PUNE", "SUR", 7, "3A", [{ name: "Rahul Patil", age: 32, gender: "Male", seat: "B1-14" }, { name: "Sneha Patil", age: 29, gender: "Female", seat: "B1-15" }], "Confirmed"),
      mk("BK10000002", "DEMO0000000002", "12010", "CSMT", "PUNE", 14, "CC", [{ name: "Amit Kulkarni", age: 41, gender: "Male", seat: "C1-8" }], "Confirmed"),
      mk("BK10000003", "DEMO0000000003", "12163", "SBC", "PUNE", 3, "SL", [{ name: "Priya Nair", age: 26, gender: "Female", seat: "S1-22" }], "Cancelled")
    ]);
  }
  // Pure helper: toggles a seat in the selection and enforces the booking limit
  function selectSeats(current, label, limit) {
    if (current.includes(label)) return current.filter(x => x !== label);
    if (current.length >= limit) throw new Error(`You can select up to ${limit} seats per booking.`);
    return [...current, label];
  }
  // API: POST /api/bookings
  async function createBooking(p) {
    const labels = p.passengers.map(x => x.seat);
    if (!labels.length) throw new Error("Select at least one seat.");
    if (!TrainService.checkSeats(p.trainNo, p.date, p.cls, labels)) throw new Error("One or more seats are no longer available. Please choose again.");
    const t = TrainService.trip(p.trainNo, p.from, p.to, p.date);
    const rand = n => Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join("");
    const b = { id: "BK" + rand(8), pnr: "DEMO" + rand(10), trainNo: t.no, trainName: t.name, from: p.from, to: p.to, date: p.date, dep: t.dep, arr: t.arr, arrDay: t.arrDay,
      cls: p.cls, passengers: p.passengers, email: p.email, mobile: p.mobile, amount: calcFare(t.fares[p.cls], labels.length).total, status: "Confirmed", createdAt: new Date().toISOString() };
    StorageService.set(K, [b, ...all()]);
    return b;
  }
  // API: GET /api/bookings (current user)
  async function getMyBookings() { init(); return all(); }
  // API: GET /api/bookings/:id
  async function getTicketDetails(id) { init(); const b = all().find(x => x.id === id); if (!b) throw new Error("Booking not found."); return b; }
  // API: POST /api/bookings/:id/cancel
  async function cancelBooking(id) {
    const list = all(), b = list.find(x => x.id === id);
    if (!b) throw new Error("Booking not found.");
    if (b.status === "Cancelled") throw new Error("This booking is already cancelled.");
    b.status = "Cancelled"; b.cancelledAt = new Date().toISOString();
    StorageService.set(K, list); return b;
  }
  return { init, calcFare, selectSeats, createBooking, getMyBookings, getTicketDetails, cancelBooking };
})();
