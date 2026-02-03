// API Helper Functions

const API_BASE = '';

// Travelers
async function getTravelers() {
  const response = await fetch(`${API_BASE}/api/travelers`);
  return await response.json();
}

async function addTraveler(name) {
  const response = await fetch(`${API_BASE}/api/travelers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name })
  });
  return await response.json();
}

async function updateTraveler(id, data) {
  const response = await fetch(`${API_BASE}/api/travelers/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return await response.json();
}

async function deleteTraveler(id) {
  const response = await fetch(`${API_BASE}/api/travelers/${id}`, {
    method: 'DELETE'
  });
  return await response.json();
}

// Bookings
async function getBookings() {
  const response = await fetch(`${API_BASE}/api/bookings`);
  return await response.json();
}

async function getBooking(id) {
  const response = await fetch(`${API_BASE}/api/bookings/${id}`);
  return await response.json();
}

async function createBooking(data) {
  const response = await fetch(`${API_BASE}/api/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return await response.json();
}

async function updateBooking(id, data) {
  const response = await fetch(`${API_BASE}/api/bookings/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return await response.json();
}

async function deleteBooking(id) {
  const response = await fetch(`${API_BASE}/api/bookings/${id}`, {
    method: 'DELETE'
  });
  return await response.json();
}

// Flights
async function getFlights() {
  const response = await fetch(`${API_BASE}/api/flights`);
  return await response.json();
}

async function getBookingFlights(bookingId) {
  const response = await fetch(`${API_BASE}/api/bookings/${bookingId}/flights`);
  return await response.json();
}

async function createFlight(data) {
  const response = await fetch(`${API_BASE}/api/flights`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return await response.json();
}

async function updateFlight(id, data) {
  const response = await fetch(`${API_BASE}/api/flights/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return await response.json();
}

async function deleteFlight(id) {
  const response = await fetch(`${API_BASE}/api/flights/${id}`, {
    method: 'DELETE'
  });
  return await response.json();
}

async function deleteBookingFlights(bookingId) {
  const response = await fetch(`${API_BASE}/api/bookings/${bookingId}/flights`, {
    method: 'DELETE'
  });
  return await response.json();
}

// FlightAware
async function fetchFlightData(flightNumber, flightDate) {
  const response = await fetch(`${API_BASE}/api/fetch-flight`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ flightNumber, flightDate })
  });
  return await response.json();
}

// Export CSV
function exportCSV() {
  window.location.href = `${API_BASE}/api/export-csv`;
}

// Utility Functions
function calculateLayover(arrivalTime, arrivalDate, departureTime, departureDate) {
  try {
    const arrival = new Date(`${arrivalDate} ${arrivalTime}`);
    const departure = new Date(`${departureDate} ${departureTime}`);
    
    const diffMs = departure - arrival;
    const diffMins = Math.floor(diffMs / 1000 / 60);
    
    if (diffMins < 0) return 'Invalid';
    
    const hours = Math.floor(diffMins / 60);
    const minutes = diffMins % 60;
    
    if (hours === 0) return `${minutes}m`;
    if (minutes === 0) return `${hours}h`;
    return `${hours}h ${minutes}m`;
  } catch (error) {
    return 'N/A';
  }
}
