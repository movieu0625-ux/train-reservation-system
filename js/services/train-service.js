/* TRAIN SERVICE (demo data). Each async function is an API integration point:
   swap the body for fetch() when the backend exists. */
const TrainService = (() => {
  const CFG = DB.seatConfig;
  const mins = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const hhmm = m => { const x = ((m % 1440) + 1440) % 1440; return String(Math.floor(x / 60)).padStart(2, "0") + ":" + String(x % 60).padStart(2, "0"); };
  const durText = m => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;
  const station = c => DB.stations.find(s => s.code === c);
  const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = seed => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  function trip(no, from, to, date) {
    const t = DB.trains.find(x => x.no === no);
    if (!t) throw new Error("Train not found.");
    const f = t.route.find(r => r[0] === from), o = t.route.find(r => r[0] === to);
    if (!f || !o || o[1] <= f[1]) throw new Error("This train does not run between the chosen stations.");
    const s = mins(t.start), dep = s + f[1], arr = s + o[1], d = o[1] - f[1], fares = {};
    t.classes.forEach(c => fares[c] = Math.max(55, Math.round(CFG.rates[c] * d / 5) * 5));
    return { no: t.no, name: t.name, from, to, fromName: station(from).name, toName: station(to).name, date,
      dep: hhmm(dep), arr: hhmm(arr), arrDay: Math.floor(arr / 1440) - Math.floor(dep / 1440),
      duration: durText(d), classes: t.classes, fares };
  }
  function userTaken(no, date, cls) {
    return new Set(StorageService.get("bookings", []).filter(b => b.trainNo === no && b.date === date && b.cls === cls && b.status !== "Cancelled")
      .flatMap(b => b.passengers.map(p => p.seat)));
  }
  function buildSeats(no, date, cls) {
    const c = CFG.classes[cls], r = rng(hash(no + date + cls)), taken = userTaken(no, date, cls);
    return Array.from({ length: c.count }, (_, i) => {
      const num = i + 1, label = `${c.prefix}-${num}`, x = r();
      let status = x < CFG.bookedRatio ? "booked" : x < CFG.bookedRatio + CFG.unavailableRatio ? "unavailable" : "available";
      if (taken.has(label)) status = "booked";
      return { label, num, status };
    });
  }
  const checkSeats = (no, date, cls, labels) => { const m = new Map(buildSeats(no, date, cls).map(s => [s.label, s.status])); return labels.every(l => m.get(l) === "available"); };

  // API: GET /api/trains?from=&to=&date=
  async function searchTrains({ from, to, date }) {
    return DB.trains.filter(t => { const i = t.route.findIndex(r => r[0] === from), j = t.route.findIndex(r => r[0] === to); return i >= 0 && j > i; })
      .map(t => { const d = trip(t.no, from, to, date); d.availability = {}; d.classes.forEach(c => d.availability[c] = buildSeats(t.no, date, c).filter(s => s.status === "available").length); return d; })
      .sort((a, b) => a.dep.localeCompare(b.dep));
  }
  // API: GET /api/trains/:no?from=&to=&date=
  async function getTrainDetails(no, from, to, date) { return trip(no, from, to, date); }
  // API: GET /api/trains/:no/seats?date=&class=
  async function getAvailableSeats(no, date, cls) { return { config: CFG.classes[cls], seats: buildSeats(no, date, cls) }; }

  return { searchTrains, getTrainDetails, getAvailableSeats, trip, checkSeats, station };
})();
