# ✈️ Family Travel Tracker

A beautiful, full-stack travel booking tracker built with Cloudflare Workers and D1 database.

![License](https://img.shields.io/badge/license-Private-blue)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-orange)

## Features

- 🎫 **Booking Management** - Track all family flight bookings in one place
- 👥 **Multi-Traveler Support** - Manage bookings for multiple family members
- 📅 **Dual Views** - List view for details, Calendar view for scheduling
- ✈️ **FlightAware Integration** - Auto-fetch flight details with one click
- 💰 **Payment Tracking** - Support for both cash and miles payments
- 🔄 **Multi-Segment Flights** - Handle connections and layovers seamlessly
- ❌ **Cancellation Tracking** - Keep records of canceled bookings with refund info
- 📊 **CSV Export** - Download all your booking data
- 🎨 **Beautiful Design** - Clean, cream-colored professional interface

## Tech Stack

- **Backend:** Cloudflare Workers (Hono framework)
- **Database:** Cloudflare D1 (SQLite)
- **Frontend:** Vanilla JavaScript, HTML, CSS
- **API:** FlightAware AeroAPI
- **Deployment:** Cloudflare Workers

## Quick Start

See [SETUP.md](./SETUP.md) for complete step-by-step instructions.

### TL;DR

```bash
# 1. Create D1 database
wrangler d1 create travel-tracker-db

# 2. Update wrangler.toml with your database_id

# 3. Initialize database
wrangler d1 execute travel-tracker-db --remote --file=./schema/schema.sql

# 4. Deploy
wrangler deploy
```

## Usage

### First Time Setup
1. Visit your deployed URL
2. Go to `/admin.html`
3. Login (password: `jamisonct9`)
4. Add travelers (family members)
5. Start creating bookings!

### Creating a Booking
1. Click "New Booking"
2. Select traveler(s)
3. Choose booking type
4. Enter payment details
5. Add flights (use "Fetch" to auto-fill from FlightAware)
6. Save!

### Views
- **List View** (`/`) - Accordion-style detailed view of all bookings
- **Calendar View** (`/calendar.html`) - Monthly calendar showing all flights
- **Canceled** (`/canceled.html`) - Archive of canceled bookings

## Project Structure

```
travel-tracker-workers/
├── src/
│   └── index.js           # Main Worker with API routes
├── public/
│   ├── index.html         # Bookings page
│   ├── calendar.html      # Calendar view
│   ├── canceled.html      # Canceled bookings
│   ├── admin.html         # Admin panel
│   ├── css/
│   │   └── styles.css     # Main stylesheet
│   └── js/
│       ├── api.js         # API helper functions
│       ├── bookings.js    # Bookings page logic
│       ├── calendar.js    # Calendar logic
│       ├── canceled.js    # Canceled page logic
│       └── admin.js       # Admin logic
├── schema/
│   └── schema.sql         # D1 database schema
├── wrangler.toml          # Cloudflare configuration
└── package.json
```

## API Endpoints

### Travelers
- `GET /api/travelers` - List all travelers
- `POST /api/travelers` - Add traveler
- `PUT /api/travelers/:id` - Update traveler
- `DELETE /api/travelers/:id` - Delete traveler

### Bookings
- `GET /api/bookings` - List all bookings
- `GET /api/bookings/:id` - Get single booking
- `POST /api/bookings` - Create booking
- `PUT /api/bookings/:id` - Update booking
- `DELETE /api/bookings/:id` - Delete booking

### Flights
- `GET /api/flights` - List all flights
- `GET /api/bookings/:id/flights` - Get flights for booking
- `POST /api/flights` - Add flight
- `PUT /api/flights/:id` - Update flight
- `DELETE /api/flights/:id` - Delete flight

### Utilities
- `POST /api/fetch-flight` - Fetch flight data from FlightAware
- `GET /api/export-csv` - Export all bookings to CSV

## Database Schema

### travelers
- `id` - Unique identifier
- `name` - Traveler name
- `color` - Assigned color for UI
- `created_at` - Timestamp

### bookings
- `id` - Unique identifier
- `traveler_id` - Foreign key to travelers
- `booking_type` - roundtrip/oneway/multicity
- `payment_type` - cash/miles
- `cost`, `miles`, `fees` - Payment details
- `flight_class`, `secondary_class` - Cabin class
- `ticket_issue_date`, `ticket_end_date`
- `pnr` - Booking reference
- `status` - active/canceled
- `refund_*` - Cancellation details
- `created_at` - Timestamp

### flights
- `id` - Unique identifier
- `booking_id` - Foreign key to bookings
- `segment_type` - outbound/return/trip1/trip2
- `segment_order` - Order in itinerary
- `flight_number`, `flight_date`
- `departure_airport`, `arrival_airport`
- `departure_time`, `arrival_time`
- `aircraft_type`, `airline`
- `created_at` - Timestamp

## Configuration

### Admin Password
Default: `jamisonct9`

To change, edit in `public/js/admin.js`:
```javascript
const ADMIN_PASSWORD = 'your_new_password';
```

### FlightAware API Key
Located in `src/index.js`:
```javascript
const FLIGHTAWARE_API_KEY = 'your_api_key';
```

## Development

### Local Development
```bash
npm install
wrangler dev
```

Visit http://localhost:8787

### Deploy to Production
```bash
wrangler deploy
```

### View Logs
```bash
wrangler tail
```

### Database Management
```bash
# Query database
wrangler d1 execute travel-tracker-db --remote --command "SELECT * FROM bookings"

# Backup database
wrangler d1 export travel-tracker-db --remote --output=backup.sql

# Restore database
wrangler d1 execute travel-tracker-db --remote --file=backup.sql
```

## Contributing

This is a private family project, but feel free to fork for your own use!

## License

Private use only.

## Support

For issues or questions, see:
- [SETUP.md](./SETUP.md) - Complete setup instructions
- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [D1 Database Docs](https://developers.cloudflare.com/d1/)

---

Made with ✈️ for tracking family adventures!
