import { Hono } from 'hono';
import { cors } from 'hono/cors';

const app = new Hono();

// Enable CORS
app.use('/*', cors());

// FlightAware API configuration
const FLIGHTAWARE_API_KEY = 'fGCgJggQtlu2mhvV6sWSvx5DsZAAbjqr';
const FLIGHTAWARE_BASE_URL = 'https://aeroapi.flightaware.com/aeroapi';

// ===== TRAVELERS ROUTES =====

// Get all travelers
app.get('/api/travelers', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM travelers ORDER BY created_at ASC'
  ).all();
  return c.json(results);
});

// Add traveler
app.post('/api/travelers', async (c) => {
  const { name } = await c.req.json();
  
  const colors = [
    '#8B7355', '#A0826D', '#6B5D52', '#9B8578', '#7D6E5D',
    '#8E7968', '#6F5E52', '#A18B7A', '#736458', '#957F6D'
  ];
  
  // Get used colors
  const { results: existing } = await c.env.DB.prepare(
    'SELECT color FROM travelers'
  ).all();
  const usedColors = existing.map(t => t.color);
  const availableColors = colors.filter(c => !usedColors.includes(c));
  const color = availableColors.length > 0 ? availableColors[0] : colors[0];
  
  const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
  
  await c.env.DB.prepare(
    'INSERT INTO travelers (id, name, color) VALUES (?, ?, ?)'
  ).bind(id, name, color).run();
  
  return c.json({ id, name, color });
});

// Update traveler
app.put('/api/travelers/:id', async (c) => {
  const id = c.req.param('id');
  const { name, color } = await c.req.json();
  
  await c.env.DB.prepare(
    'UPDATE travelers SET name = ?, color = ? WHERE id = ?'
  ).bind(name, color, id).run();
  
  return c.json({ success: true });
});

// Delete traveler
app.delete('/api/travelers/:id', async (c) => {
  const id = c.req.param('id');
  
  await c.env.DB.prepare(
    'DELETE FROM travelers WHERE id = ?'
  ).bind(id).run();
  
  return c.json({ success: true });
});

// ===== BOOKINGS ROUTES =====

// Get all bookings
app.get('/api/bookings', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM bookings ORDER BY created_at DESC'
  ).all();
  return c.json(results);
});

// Get single booking
app.get('/api/bookings/:id', async (c) => {
  const id = c.req.param('id');
  const booking = await c.env.DB.prepare(
    'SELECT * FROM bookings WHERE id = ?'
  ).bind(id).first();
  return c.json(booking);
});

// Create booking
app.post('/api/bookings', async (c) => {
  const data = await c.req.json();
  const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
  
  await c.env.DB.prepare(`
    INSERT INTO bookings (
      id, traveler_id, booking_type, payment_type, cost, miles, fees,
      flight_class, secondary_class, ticket_end_date, ticket_issue_date,
      pnr, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(
    id,
    data.travelerId,
    data.bookingType,
    data.paymentType,
    data.cost || null,
    data.miles || null,
    data.fees || null,
    data.flightClass || null,
    data.secondaryClass || null,
    data.ticketEndDate || null,
    data.ticketIssueDate || null,
    data.pnr || null,
    data.status || 'active'
  ).run();
  
  return c.json({ id, ...data });
});

// Update booking
app.put('/api/bookings/:id', async (c) => {
  const id = c.req.param('id');
  const data = await c.req.json();
  
  await c.env.DB.prepare(`
    UPDATE bookings SET
      traveler_id = ?, booking_type = ?, payment_type = ?, cost = ?,
      miles = ?, fees = ?, flight_class = ?, secondary_class = ?,
      ticket_end_date = ?, ticket_issue_date = ?, pnr = ?, status = ?,
      canceled_at = ?, refund_type = ?, refund_amount = ?, refund_notes = ?
    WHERE id = ?
  `).bind(
    data.travelerId,
    data.bookingType,
    data.paymentType,
    data.cost || null,
    data.miles || null,
    data.fees || null,
    data.flightClass || null,
    data.secondaryClass || null,
    data.ticketEndDate || null,
    data.ticketIssueDate || null,
    data.pnr || null,
    data.status || 'active',
    data.canceledAt || null,
    data.refundType || null,
    data.refundAmount || null,
    data.refundNotes || null,
    id
  ).run();
  
  return c.json({ success: true });
});

// Delete booking
app.delete('/api/bookings/:id', async (c) => {
  const id = c.req.param('id');
  
  // Flights will cascade delete due to foreign key
  await c.env.DB.prepare(
    'DELETE FROM bookings WHERE id = ?'
  ).bind(id).run();
  
  return c.json({ success: true });
});

// ===== FLIGHTS ROUTES =====

// Get flights for a booking
app.get('/api/bookings/:bookingId/flights', async (c) => {
  const bookingId = c.req.param('bookingId');
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM flights WHERE booking_id = ? ORDER BY segment_order ASC'
  ).bind(bookingId).all();
  return c.json(results);
});

// Get all flights
app.get('/api/flights', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM flights ORDER BY flight_date ASC'
  ).all();
  return c.json(results);
});

// Add flight
app.post('/api/flights', async (c) => {
  const data = await c.req.json();
  const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
  
  await c.env.DB.prepare(`
    INSERT INTO flights (
      id, booking_id, segment_type, segment_order, flight_number, flight_date,
      departure_airport, arrival_airport, departure_time, arrival_time,
      aircraft_type, airline
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(
    id,
    data.bookingId,
    data.segmentType,
    data.segmentOrder,
    data.flightNumber || null,
    data.flightDate || null,
    data.departureAirport || null,
    data.arrivalAirport || null,
    data.departureTime || null,
    data.arrivalTime || null,
    data.aircraftType || null,
    data.airline || null
  ).run();
  
  return c.json({ id, ...data });
});

// Update flight
app.put('/api/flights/:id', async (c) => {
  const id = c.req.param('id');
  const data = await c.req.json();
  
  await c.env.DB.prepare(`
    UPDATE flights SET
      segment_type = ?, segment_order = ?, flight_number = ?, flight_date = ?,
      departure_airport = ?, arrival_airport = ?, departure_time = ?,
      arrival_time = ?, aircraft_type = ?, airline = ?
    WHERE id = ?
  `).bind(
    data.segmentType,
    data.segmentOrder,
    data.flightNumber || null,
    data.flightDate || null,
    data.departureAirport || null,
    data.arrivalAirport || null,
    data.departureTime || null,
    data.arrivalTime || null,
    data.aircraftType || null,
    data.airline || null,
    id
  ).run();
  
  return c.json({ success: true });
});

// Delete flight
app.delete('/api/flights/:id', async (c) => {
  const id = c.req.param('id');
  
  await c.env.DB.prepare(
    'DELETE FROM flights WHERE id = ?'
  ).bind(id).run();
  
  return c.json({ success: true });
});

// Delete flights by booking ID
app.delete('/api/bookings/:bookingId/flights', async (c) => {
  const bookingId = c.req.param('bookingId');
  
  await c.env.DB.prepare(
    'DELETE FROM flights WHERE booking_id = ?'
  ).bind(bookingId).run();
  
  return c.json({ success: true });
});

// ===== FLIGHTAWARE API ROUTE =====

app.post('/api/fetch-flight', async (c) => {
  const { flightNumber, flightDate } = await c.req.json();
  
  try {
    const ident = flightNumber.toUpperCase().replace(/\s/g, '');
    const dateObj = new Date(flightDate);
    const formattedDate = dateObj.toISOString().split('T')[0];
    
    const searchUrl = `${FLIGHTAWARE_BASE_URL}/flights/${ident}?start=${formattedDate}&end=${formattedDate}`;
    
    const response = await fetch(searchUrl, {
      method: 'GET',
      headers: {
        'x-apikey': FLIGHTAWARE_API_KEY,
        'Accept': 'application/json',
      },
    });
    
    if (!response.ok) {
      return c.json({ success: false, error: `API error: ${response.status}` });
    }
    
    const data = await response.json();
    
    if (!data.flights || data.flights.length === 0) {
      return c.json({ success: false, error: 'No flights found for this date' });
    }
    
    const flight = data.flights[0];
    
    const formatTime = (timestamp) => {
      if (!timestamp) return '';
      const date = new Date(timestamp);
      return date.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      });
    };
    
    return c.json({
      success: true,
      data: {
        departureAirport: flight.origin?.code_iata || flight.origin?.code_icao || '',
        arrivalAirport: flight.destination?.code_iata || flight.destination?.code_icao || '',
        departureTime: formatTime(flight.scheduled_out || flight.estimated_out || flight.actual_out),
        arrivalTime: formatTime(flight.scheduled_in || flight.estimated_in || flight.actual_in),
        aircraftType: flight.aircraft_type || '',
        airline: flight.operator || flight.operator_iata || '',
      }
    });
  } catch (error) {
    return c.json({ success: false, error: error.message });
  }
});

// ===== EXPORT CSV ROUTE =====

app.get('/api/export-csv', async (c) => {
  const { results: bookings } = await c.env.DB.prepare('SELECT * FROM bookings').all();
  const { results: flights } = await c.env.DB.prepare('SELECT * FROM flights').all();
  const { results: travelers } = await c.env.DB.prepare('SELECT * FROM travelers').all();
  
  const rows = [];
  rows.push([
    'Traveler', 'PNR', 'Booking Type', 'Payment Type', 'Cost', 'Class',
    'Secondary Class', 'Ticket Issue Date', 'Ticket End Date', 'Flight Number',
    'Flight Date', 'Departure Airport', 'Arrival Airport', 'Departure Time',
    'Arrival Time', 'Aircraft', 'Airline', 'Status'
  ].join(','));
  
  bookings.forEach(booking => {
    const traveler = travelers.find(t => t.id === booking.traveler_id);
    const bookingFlights = flights.filter(f => f.booking_id === booking.id);
    
    if (bookingFlights.length === 0) {
      rows.push([
        traveler?.name || '', booking.pnr || '', booking.booking_type || '',
        booking.payment_type || '', booking.cost || '', booking.flight_class || '',
        booking.secondary_class || '', booking.ticket_issue_date || '',
        booking.ticket_end_date || '', '', '', '', '', '', '', '', '',
        booking.status || 'active'
      ].join(','));
    } else {
      bookingFlights.forEach(flight => {
        rows.push([
          traveler?.name || '', booking.pnr || '', booking.booking_type || '',
          booking.payment_type || '', booking.cost || '', booking.flight_class || '',
          booking.secondary_class || '', booking.ticket_issue_date || '',
          booking.ticket_end_date || '', flight.flight_number || '',
          flight.flight_date || '', flight.departure_airport || '',
          flight.arrival_airport || '', flight.departure_time || '',
          flight.arrival_time || '', flight.aircraft_type || '',
          flight.airline || '', booking.status || 'active'
        ].join(','));
      });
    }
  });
  
  const csv = rows.join('\n');
  
  return c.text(csv, 200, {
    'Content-Type': 'text/csv',
    'Content-Disposition': `attachment; filename="travel-bookings-${new Date().toISOString().split('T')[0]}.csv"`
  });
});

// Serve static files
app.get('/*', async (c) => {
  return c.env.ASSETS.fetch(c.req.raw);
});

export default app;
