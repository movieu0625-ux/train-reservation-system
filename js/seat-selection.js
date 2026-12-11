/* Renders the seat grid. Pure UI: seat data comes from TrainService, rules from BookingService. */
const SeatSelector = {
  render(grid, seats, cfg, selected, onToggle) {
    grid.innerHTML = "";
    grid.style.gridTemplateColumns = "var(--sz) ".repeat(cfg.aisleAfter) + "var(--aisle) " + "var(--sz) ".repeat(cfg.cols - cfg.aisleAfter);
    seats.forEach((s, i) => {
      const isSel = selected.includes(s.label), b = document.createElement("button");
      b.type = "button"; b.className = "seat " + (isSel ? "selected" : s.status); b.textContent = s.num;
      b.title = `${s.label}: ${isSel ? "selected" : s.status}`; b.setAttribute("aria-label", `Seat ${s.label}, ${isSel ? "selected" : s.status}`);
      if (!isSel && s.status !== "available") b.disabled = true; else b.onclick = () => onToggle(s.label);
      grid.appendChild(b);
      if (i % cfg.cols === cfg.aisleAfter - 1) grid.appendChild(document.createElement("span"));
    });
  }
};
