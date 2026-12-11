/* Demo seat configuration. Seat status is generated from this config in train-service.js.
   Replace with GET /api/trains/:no/seats?date=&class= later. */
window.DB = window.DB || {};
DB.seatConfig = {
  maxSeats: 6,
  bookedRatio: 0.35,
  unavailableRatio: 0.05,
  rates: { SL: 0.45, "3A": 1.2, "2A": 1.7, "1A": 3, CC: 1.3, "2S": 0.25 },
  classes: {
    SL:   { label: "Sleeper (SL)",     prefix: "S1", count: 48, cols: 6, aisleAfter: 3 },
    "3A": { label: "AC 3 Tier (3A)",   prefix: "B1", count: 42, cols: 6, aisleAfter: 3 },
    "2A": { label: "AC 2 Tier (2A)",   prefix: "A1", count: 24, cols: 4, aisleAfter: 2 },
    "1A": { label: "AC First (1A)",    prefix: "H1", count: 12, cols: 4, aisleAfter: 2 },
    CC:   { label: "Chair Car (CC)",   prefix: "C1", count: 40, cols: 5, aisleAfter: 2 },
    "2S": { label: "Second Sitting (2S)", prefix: "D1", count: 50, cols: 5, aisleAfter: 2 }
  }
};
