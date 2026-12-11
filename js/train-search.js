/* Search form (Home + Find Train) and train results */
const TrainSearch = (() => {
  const stations = DB.stations, label = s => `${s.name} (${s.code})`;
  function resolve(v) {
    v = (v || "").trim(); if (!v) return null;
    const m = v.match(/\(([A-Za-z]+)\)\s*$/), code = (m ? m[1] : v).toUpperCase(), q = v.toLowerCase();
    return stations.find(s => s.code === code) || stations.find(s => s.name.toLowerCase() === q || s.city.toLowerCase() === q) || null;
  }
  function autocomplete(input, list) {
    const show = () => {
      const q = input.value.trim().toLowerCase();
      const m = stations.filter(s => !q || (s.name + " " + s.city + " " + s.code).toLowerCase().includes(q)).slice(0, 6);
      list.innerHTML = m.map(s => `<li data-v="${App.esc(label(s))}"><b>${s.code}</b> ${s.name}<small>${s.city}</small></li>`).join("");
      list.classList.toggle("open", m.length > 0);
    };
    input.addEventListener("input", show); input.addEventListener("focus", show);
    input.addEventListener("blur", () => list.classList.remove("open"));
    list.addEventListener("mousedown", e => { const li = e.target.closest("li"); if (li) { e.preventDefault(); input.value = li.dataset.v; list.classList.remove("open"); V.setError(input, ""); } });
  }
  function initForm() {
    const f = document.getElementById("searchForm"); if (!f) return;
    const from = f.querySelector("#from"), to = f.querySelector("#to"), date = f.querySelector("#date");
    date.min = App.today(); date.max = App.addDays(App.today(), 120); date.value = App.addDays(App.today(), 1);
    autocomplete(from, f.querySelector("#fromList")); autocomplete(to, f.querySelector("#toList"));
    f.querySelector("#swapBtn").onclick = () => { [from.value, to.value] = [to.value, from.value]; };
    f.addEventListener("submit", e => {
      e.preventDefault();
      const a = resolve(from.value), b = resolve(to.value);
      const r = [V.check(from, !!a, "Choose a station from the list."), V.check(to, !!b && !(a && a.code === b.code), b && a && a.code === b.code ? "From and To must be different." : "Choose a station from the list."),
        V.check(date, !!date.value && date.value >= date.min && date.value <= date.max, "Pick a date from today up to 120 days ahead.")];
      if (r.includes(false)) return;
      App.go("find-train", { from: a.code, to: b.code, date: date.value });
    });
  }
  const chip = (c, t) => { const n = t.availability[c];
    return `<button type="button" class="chip ${n ? "" : "soldout"}" data-cls="${c}" ${n ? "" : "disabled"}><b>${c}</b><span>${App.money(t.fares[c])}</span><em class="${n ? "ok" : "no"}">${n ? n + " seats" : "Sold out"}</em></button>`; };
  const card = t => { const first = t.classes.find(c => t.availability[c] > 0);
    return `<article class="train-card" data-no="${t.no}" data-cls="${first || ""}">
      <div class="tc-head"><div><h3>${App.esc(t.name)}</h3><span class="tno">Train ${t.no}</span></div><span class="demo-tag">Demo data</span></div>
      <div class="tc-route"><div><b>${t.dep}</b><small>${App.esc(t.fromName)}</small></div>
        <div class="tc-mid"><span>${t.duration}</span><i></i></div>
        <div><b>${t.arr}${t.arrDay ? `<sup>+${t.arrDay}</sup>` : ""}</b><small>${App.esc(t.toName)}</small></div></div>
      <div class="chips">${t.classes.map(c => chip(c, t)).join("")}</div>
      <div class="tc-foot"><span class="muted">Fare shown per passenger, before charges</span><button class="btn btn-primary select-btn" ${first ? "" : "disabled"}>Select Train</button></div></article>`; };
  async function results() {
    const box = document.getElementById("results"); if (!box) return;
    const q = App.params(), sum = document.getElementById("summary");
    if (!q.from || !q.to || !q.date) { box.innerHTML = `<div class="empty"><h3>Search for a train</h3><p>Enter your stations and journey date above.</p></div>`; return; }
    const a = TrainService.station(q.from), b = TrainService.station(q.to);
    if (!a || !b) { box.innerHTML = `<div class="empty"><h3>Unknown station</h3><p>Please search again.</p></div>`; return; }
    document.getElementById("from").value = label(a); document.getElementById("to").value = label(b);
    if (q.date >= App.today()) document.getElementById("date").value = q.date;
    const list = await TrainService.searchTrains(q);
    sum.textContent = `${list.length} demo train${list.length === 1 ? "" : "s"} from ${a.name} to ${b.name} on ${App.fmtDate(q.date)}`;
    box.innerHTML = list.length ? list.map(card).join("") : `<div class="empty"><h3>No demo trains on this route</h3><p>Try Mumbai ⇄ Pune, Pune ⇄ Solapur, or Delhi ⇄ Howrah.</p></div>`;
    box.addEventListener("click", e => {
      const c = e.target.closest(".train-card"); if (!c) return;
      const ch = e.target.closest(".chip");
      if (ch && !ch.disabled) { c.querySelectorAll(".chip").forEach(x => x.classList.remove("active")); ch.classList.add("active"); c.dataset.cls = ch.dataset.cls; }
      if (e.target.closest(".select-btn")) {
        StorageService.sset("selection", { trainNo: c.dataset.no, from: q.from, to: q.to, date: q.date, cls: c.dataset.cls });
        if (App.requireLogin("pages/booking.html")) App.go("booking");
      }
    });
    box.querySelectorAll(".train-card").forEach(c => { const x = c.querySelector(`.chip[data-cls="${c.dataset.cls}"]`); if (x) x.classList.add("active"); });
  }
  initForm(); results();
  return { resolve };
})();
