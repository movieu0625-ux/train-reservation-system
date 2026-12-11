# RailEase: Train Reservation System (Phase 1 frontend prototype)

HTML5 + CSS3 + vanilla JavaScript only. No database, no real payment, no real email.
All trains, seats and fares are **demonstration data** (not Indian Railways / IRCTC data).

## Run
Open `index.html` in a browser (double-click). No server or build step needed.

## Demo journey
1. Home: search `Pune` to `Solapur` (or Mumbai to Pune), pick a date.
2. Select Train: you are sent to Login first (any valid email + 6+ char password), then back to Booking.
3. Choose class, tap green seats (max 6), fill passenger details, press **Pay Now**.
4. In the simulated payment screen choose success: you land on your e-ticket.
5. Booking tab shows all bookings (cancel updates status); Tickets lets you print / Save as PDF.

## Structure
- `index.html`, `pages/*.html`: markup only (no business logic)
- `css/`: `style.css`, `responsive.css`, `booking.css`, `ticket.css`
- `js/`: UI controllers (`train-search`, `booking`, `seat-selection`, `my-bookings`, `tickets`, `authentication`, `validation`, `navigation`, `app`)
- `js/services/`: data layer (`train-service`, `booking-service`, `auth-service`, `storage-service`)
- `data/`: sample data as `.js` files (not `.json`) so the site works from `file://` without a server

## Phase 2: API integration points
| Function | File | Future endpoint |
|---|---|---|
| searchTrains() | train-service.js | GET /api/trains?from&to&date |
| getTrainDetails() | train-service.js | GET /api/trains/:no |
| getAvailableSeats() | train-service.js | GET /api/trains/:no/seats?date&class |
| selectSeats() | booking-service.js | POST /api/seat-holds (currently local logic) |
| createBooking() | booking-service.js | POST /api/bookings |
| getMyBookings() | booking-service.js | GET /api/bookings |
| getTicketDetails() | booking-service.js | GET /api/bookings/:id |
| cancelBooking() | booking-service.js | POST /api/bookings/:id/cancel |
| loginUser() / registerUser() | auth-service.js | POST /api/auth/login, /register |

Replace each function body with `fetch()`; the UI already awaits them.

## Notes
- Mock auth stores only name/email in `localStorage`. **Never** passwords. Real auth needs a server.
- Bookings are stored in `localStorage` (browser only). Clear site data to reset.
- Fare charges (reservation, GST, service) are demo values.
