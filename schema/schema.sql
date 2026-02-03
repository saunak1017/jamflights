-- Travel Tracker Database Schema

-- Travelers table
CREATE TABLE IF NOT EXISTS travelers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  color TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  traveler_id TEXT NOT NULL,
  booking_type TEXT NOT NULL,
  payment_type TEXT NOT NULL,
  cost TEXT,
  miles TEXT,
  fees TEXT,
  flight_class TEXT,
  secondary_class TEXT,
  ticket_end_date TEXT,
  ticket_issue_date TEXT,
  pnr TEXT,
  status TEXT DEFAULT 'active',
  canceled_at DATETIME,
  refund_type TEXT,
  refund_amount TEXT,
  refund_notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (traveler_id) REFERENCES travelers(id)
);

-- Flights table
CREATE TABLE IF NOT EXISTS flights (
  id TEXT PRIMARY KEY,
  booking_id TEXT NOT NULL,
  segment_type TEXT NOT NULL,
  segment_order INTEGER NOT NULL,
  flight_number TEXT,
  flight_date TEXT,
  departure_airport TEXT,
  arrival_airport TEXT,
  departure_time TEXT,
  arrival_time TEXT,
  aircraft_type TEXT,
  airline TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_bookings_traveler ON bookings(traveler_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_flights_booking ON flights(booking_id);
CREATE INDEX IF NOT EXISTS idx_flights_date ON flights(flight_date);
