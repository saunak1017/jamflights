// Bookings page logic

let allBookings = [];
let allTravelers = [];
let allFlights = [];
let editingBookingId = null;
let cancelingBookingId = null;
let outboundSegmentCount = 1;
let returnSegmentCount = 1;

// Load initial data
document.addEventListener('DOMContentLoaded', async () => {
  await loadTravelers();
  await loadBookings();
});

async function loadTravelers() {
  allTravelers = await getTravelers();
  
  // Populate filter dropdown
  const filter = document.getElementById('travelerFilter');
  filter.innerHTML = '<option value="all">All Travelers</option>';
  allTravelers.forEach(t => {
    filter.innerHTML += `<option value="${t.id}">${t.name}</option>`;
  });
}

async function loadBookings() {
  allBookings = await getBookings();
  allFlights = await getFlights();
  
  renderBookings();
}

function renderBookings() {
  const container = document.getElementById('bookingsList');
  const filterValue = document.getElementById('travelerFilter').value;
  const showAll = document.getElementById('showAllFlights').checked;
  
  let filtered = allBookings.filter(b => b.status !== 'canceled');
  
  if (filterValue !== 'all') {
    filtered = filtered.filter(b => b.traveler_id === filterValue);
  }
  
  if (!showAll) {
    const now = new Date();
    filtered = filtered.filter(booking => {
      const bookingFlights = allFlights.filter(f => f.booking_id === booking.id);
      return bookingFlights.some(f => new Date(f.flight_date) >= now);
    });
  }
  
  // Sort by earliest flight date
  filtered.sort((a, b) => {
    const aFlights = allFlights.filter(f => f.booking_id === a.id);
    const bFlights = allFlights.filter(f => f.booking_id === b.id);
    
    const aEarliest = aFlights.length > 0 
      ? Math.min(...aFlights.map(f => new Date(f.flight_date).getTime()))
      : 0;
    const bEarliest = bFlights.length > 0
      ? Math.min(...bFlights.map(f => new Date(f.flight_date).getTime()))
      : 0;
    
    return aEarliest - bEarliest;
  });
  
  if (filtered.length === 0) {
    container.innerHTML = '<div class="card" style="text-align: center; padding: 3rem;"><p style="color: #6b7280;">No bookings found. Create your first booking!</p></div>';
    return;
  }
  
  container.innerHTML = filtered.map(booking => renderBookingCard(booking)).join('');
}

function renderBookingCard(booking) {
  const traveler = allTravelers.find(t => t.id === booking.traveler_id);
  const flights = allFlights.filter(f => f.booking_id === booking.id);
  
  const route = getRouteSummary(booking, flights);
  const cost = getCostDisplay(booking);
  
  const outbound = flights.filter(f => f.segment_type === 'outbound' || f.segment_type === 'trip1')
    .sort((a, b) => a.segment_order - b.segment_order);
  const returns = flights.filter(f => f.segment_type === 'return' || f.segment_type === 'trip2')
    .sort((a, b) => a.segment_order - b.segment_order);
  
  return `
    <div class="booking-card" style="border-color: ${traveler?.color || '#8B7355'};" id="booking-${booking.id}">
      <div class="booking-card-header" onclick="toggleBooking('${booking.id}')">
        <div class="flex-between">
          <div style="flex: 1;">
            <div class="booking-card-title">${route} <span class="text-sm" style="color: #6b7280;">${booking.pnr || ''}</span></div>
            <div class="booking-card-meta">
              <span>${traveler?.name || 'Unknown'}</span>
              <span>•</span>
              <span class="font-medium">${cost}</span>
              <span>•</span>
              <span>${booking.flight_class || ''}${booking.secondary_class ? ' / ' + booking.secondary_class : ''}</span>
            </div>
          </div>
          <div class="booking-card-actions" onclick="event.stopPropagation();">
            <button onclick="editBooking('${booking.id}')" class="text-sm" style="color: #2563eb; background: none; border: none; cursor: pointer;">Edit</button>
            <button onclick="cancelBooking('${booking.id}')" class="text-sm" style="color: #ea580c; background: none; border: none; cursor: pointer;">Cancel</button>
            <button onclick="deleteBookingConfirm('${booking.id}')" class="text-sm" style="color: #dc2626; background: none; border: none; cursor: pointer;">Delete</button>
          </div>
        </div>
      </div>
      <div class="booking-card-body">
        ${outbound.length > 0 ? `
          <div class="mt-4">
            <h4 class="text-sm font-medium" style="color: #374151; margin-bottom: 0.5rem;">
              ${booking.booking_type === 'multicity' ? 'Trip 1' : 'Outbound'}
            </h4>
            ${renderFlightSegments(outbound)}
          </div>
        ` : ''}
        ${returns.length > 0 ? `
          <div class="mt-4">
            <h4 class="text-sm font-medium" style="color: #374151; margin-bottom: 0.5rem;">
              ${booking.booking_type === 'multicity' ? 'Trip 2' : 'Return'}
            </h4>
            ${renderFlightSegments(returns)}
          </div>
        ` : ''}
        <div class="mt-4" style="padding-top: 1rem; border-top: 1px solid #f3f4f6; font-size: 0.875rem; color: #6b7280;">
          <div class="grid grid-2">
            <div><span class="font-medium">Ticket Issue:</span> ${booking.ticket_issue_date ? new Date(booking.ticket_issue_date).toLocaleDateString() : 'N/A'}</div>
            <div><span class="font-medium">Ticket End:</span> ${booking.ticket_end_date ? new Date(booking.ticket_end_date).toLocaleDateString() : 'N/A'}</div>
            <div><span class="font-medium">Booking Type:</span> ${booking.booking_type}</div>
            <div><span class="font-medium">Payment:</span> ${booking.payment_type}</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderFlightSegments(flights) {
  return flights.map((flight, index) => `
    <div class="flight-segment">
      <div class="flex-between text-sm">
        <div style="flex: 1;">
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <span class="font-medium">${flight.departure_airport}</span>
            <span style="color: #9ca3af;">→</span>
            <span class="font-medium">${flight.arrival_airport}</span>
          </div>
          <div style="color: #6b7280; margin-top: 0.25rem;">
            ${flight.flight_number} • ${new Date(flight.flight_date).toLocaleDateString()}
          </div>
        </div>
        <div style="text-align: right;">
          <div class="font-medium">
            ${flight.departure_time} - ${flight.arrival_time}
          </div>
          <div class="text-xs" style="color: #6b7280;">
            ${flight.aircraft_type ? flight.aircraft_type + ' • ' : ''}${flight.airline || ''}
          </div>
        </div>
      </div>
      ${index < flights.length - 1 ? `
        <div class="text-xs" style="color: #6b7280; margin-left: 1rem; margin-top: 0.5rem;">
          Layover: ${calculateLayover(
            flight.arrival_time,
            flight.flight_date,
            flights[index + 1].departure_time,
            flights[index + 1].flight_date
          )}
        </div>
      ` : ''}
    </div>
  `).join('');
}

function getRouteSummary(booking, flights) {
  if (flights.length === 0) return 'No flights';
  
  const outbound = flights.filter(f => f.segment_type === 'outbound' || f.segment_type === 'trip1');
  const returns = flights.filter(f => f.segment_type === 'return' || f.segment_type === 'trip2');
  
  const outboundRoute = outbound.length > 0
    ? `${outbound[0].departure_airport} → ${outbound[outbound.length - 1].arrival_airport}`
    : '';
  
  const returnRoute = returns.length > 0
    ? `${returns[0].departure_airport} → ${returns[returns.length - 1].arrival_airport}`
    : '';
  
  if (booking.booking_type === 'oneway') {
    return outboundRoute;
  } else if (booking.booking_type === 'roundtrip') {
    return `${outboundRoute} ↔ ${returnRoute}`;
  } else {
    return `${outboundRoute} | ${returnRoute}`;
  }
}

function getCostDisplay(booking) {
  if (booking.payment_type === 'cash') {
    return `$${booking.cost || '0'}`;
  } else {
    const miles = booking.miles ? parseInt(booking.miles).toLocaleString() : '0';
    const fees = booking.fees ? ` + $${booking.fees}` : '';
    return miles + fees;
  }
}

function toggleBooking(id) {
  const card = document.getElementById(`booking-${id}`);
  card.classList.toggle('expanded');
}

// Modal functions
function openNewBookingModal() {
  editingBookingId = null;
  document.getElementById('modalTitle').textContent = 'New Booking';
  resetBookingForm();
  populateTravelerCheckboxes();
  addSegment('outbound');
  addSegment('return');
  document.getElementById('bookingModal').classList.add('active');
}

async function editBooking(id) {
  editingBookingId = id;
  document.getElementById('modalTitle').textContent = 'Edit Booking';
  
  const booking = await getBooking(id);
  const flights = await getBookingFlights(id);
  
  // Populate form
  resetBookingForm();
  populateTravelerCheckboxes(booking.traveler_id);
  
  document.getElementById('bookingType').value = booking.booking_type || 'roundtrip';
  document.getElementById('paymentType').value = booking.payment_type || 'cash';
  document.getElementById('cost').value = booking.cost || '';
  document.getElementById('miles').value = booking.miles || '';
  document.getElementById('fees').value = booking.fees || '';
  document.getElementById('flightClass').value = booking.flight_class || '';
  document.getElementById('secondaryClass').value = booking.secondary_class || '';
  document.getElementById('ticketIssueDate').value = booking.ticket_issue_date || '';
  document.getElementById('ticketEndDate').value = booking.ticket_end_date || '';
  document.getElementById('pnr').value = booking.pnr || '';
  
  updateFormForBookingType();
  updateFormForPaymentType();
  
  // Load flights
  const outbound = flights.filter(f => f.segment_type === 'outbound' || f.segment_type === 'trip1')
    .sort((a, b) => a.segment_order - b.segment_order);
  const returns = flights.filter(f => f.segment_type === 'return' || f.segment_type === 'trip2')
    .sort((a, b) => a.segment_order - b.segment_order);
  
  document.getElementById('outboundSegments').innerHTML = '';
  document.getElementById('returnSegments').innerHTML = '';
  outboundSegmentCount = 0;
  returnSegmentCount = 0;
  
  if (outbound.length > 0) {
    outbound.forEach(flight => addSegment('outbound', flight));
  } else {
    addSegment('outbound');
  }
  
  if (returns.length > 0) {
    returns.forEach(flight => addSegment('return', flight));
  } else {
    addSegment('return');
  }
  
  document.getElementById('bookingModal').classList.add('active');
}

function resetBookingForm() {
  document.getElementById('bookingForm').reset();
  outboundSegmentCount = 0;
  returnSegmentCount = 0;
  document.getElementById('outboundSegments').innerHTML = '';
  document.getElementById('returnSegments').innerHTML = '';
}

function populateTravelerCheckboxes(selectedId = null) {
  const container = document.getElementById('travelerCheckboxes');
  container.innerHTML = allTravelers.map(t => `
    <label style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
      <input type="checkbox" name="travelers" value="${t.id}" ${selectedId === t.id ? 'checked' : ''} ${editingBookingId ? 'disabled' : ''}>
      <span>${t.name}</span>
    </label>
  `).join('');
}

function updateFormForBookingType() {
  const type = document.getElementById('bookingType').value;
  const returnSection = document.getElementById('returnSection');
  const outboundLabel = document.getElementById('outboundLabel');
  const returnLabel = document.getElementById('returnLabel');
  
  if (type === 'oneway') {
    returnSection.style.display = 'none';
  } else {
    returnSection.style.display = 'block';
  }
  
  if (type === 'multicity') {
    outboundLabel.textContent = 'Trip 1 Flights';
    returnLabel.textContent = 'Trip 2 Flights';
  } else {
    outboundLabel.textContent = 'Outbound Flights';
    returnLabel.textContent = 'Return Flights';
  }
}

function updateFormForPaymentType() {
  const type = document.getElementById('paymentType').value;
  const cashFields = document.getElementById('cashFields');
  const milesFields = document.getElementById('milesFields');
  
  if (type === 'cash') {
    cashFields.classList.remove('hidden');
    milesFields.classList.add('hidden');
  } else {
    cashFields.classList.add('hidden');
    milesFields.classList.remove('hidden');
  }
}

function addSegment(type, data = null) {
  const container = document.getElementById(type === 'outbound' ? 'outboundSegments' : 'returnSegments');
  const index = type === 'outbound' ? outboundSegmentCount++ : returnSegmentCount++;
  
  const segment = document.createElement('div');
  segment.className = 'mb-4';
  segment.style.padding = '1rem';
  segment.style.background = '#faf8f5';
  segment.style.borderRadius = '0.375rem';
  segment.innerHTML = `
    <div class="flex-between mb-4">
      <h4 class="text-sm font-medium">Segment ${index + 1}</h4>
      ${index > 0 ? `<button type="button" onclick="this.closest('.mb-4').remove()" class="text-sm" style="color: #dc2626;">Remove</button>` : ''}
    </div>
    <div class="grid grid-3 gap-2 mb-4">
      <div class="form-group" style="margin-bottom: 0;">
        <label class="text-xs">Flight Number</label>
        <input type="text" class="flight-number" value="${data?.flight_number || ''}" placeholder="VS45" style="padding: 0.25rem 0.5rem; font-size: 0.875rem;">
      </div>
      <div class="form-group" style="margin-bottom: 0;">
        <label class="text-xs">Flight Date</label>
        <input type="date" class="flight-date" value="${data?.flight_date || ''}" style="padding: 0.25rem 0.5rem; font-size: 0.875rem;">
      </div>
      <div class="form-group" style="margin-bottom: 0; display: flex; align-items: flex-end;">
        <button type="button" onclick="fetchFlight(this)" class="btn btn-primary" style="width: 100%; padding: 0.25rem 0.75rem; font-size: 0.875rem;">Fetch</button>
      </div>
    </div>
    <div class="grid grid-2 gap-2">
      <div class="form-group" style="margin-bottom: 0;">
        <label class="text-xs">Departure Airport</label>
        <input type="text" class="dep-airport" value="${data?.departure_airport || ''}" placeholder="JFK" style="padding: 0.25rem 0.5rem; font-size: 0.875rem;">
      </div>
      <div class="form-group" style="margin-bottom: 0;">
        <label class="text-xs">Arrival Airport</label>
        <input type="text" class="arr-airport" value="${data?.arrival_airport || ''}" placeholder="LHR" style="padding: 0.25rem 0.5rem; font-size: 0.875rem;">
      </div>
      <div class="form-group" style="margin-bottom: 0;">
        <label class="text-xs">Departure Time</label>
        <input type="text" class="dep-time" value="${data?.departure_time || ''}" placeholder="7:30 PM" style="padding: 0.25rem 0.5rem; font-size: 0.875rem;">
      </div>
      <div class="form-group" style="margin-bottom: 0;">
        <label class="text-xs">Arrival Time</label>
        <input type="text" class="arr-time" value="${data?.arrival_time || ''}" placeholder="6:00 AM" style="padding: 0.25rem 0.5rem; font-size: 0.875rem;">
      </div>
      <div class="form-group" style="margin-bottom: 0;">
        <label class="text-xs">Aircraft Type</label>
        <input type="text" class="aircraft" value="${data?.aircraft_type || ''}" placeholder="789" style="padding: 0.25rem 0.5rem; font-size: 0.875rem;">
      </div>
      <div class="form-group" style="margin-bottom: 0;">
        <label class="text-xs">Airline</label>
        <input type="text" class="airline" value="${data?.airline || ''}" placeholder="Virgin Atlantic" style="padding: 0.25rem 0.5rem; font-size: 0.875rem;">
      </div>
    </div>
  `;
  
  container.appendChild(segment);
}

async function fetchFlight(button) {
  const segment = button.closest('.mb-4');
  const flightNumber = segment.querySelector('.flight-number').value;
  const flightDate = segment.querySelector('.flight-date').value;
  
  if (!flightNumber || !flightDate) {
    alert('Please enter flight number and date first');
    return;
  }
  
  button.textContent = 'Fetching...';
  button.disabled = true;
  
  const result = await fetchFlightData(flightNumber, flightDate);
  
  if (result.success) {
    segment.querySelector('.dep-airport').value = result.data.departureAirport;
    segment.querySelector('.arr-airport').value = result.data.arrivalAirport;
    segment.querySelector('.dep-time').value = result.data.departureTime;
    segment.querySelector('.arr-time').value = result.data.arrivalTime;
    segment.querySelector('.aircraft').value = result.data.aircraftType;
    segment.querySelector('.airline').value = result.data.airline;
  } else {
    alert(`Failed to fetch flight data: ${result.error}`);
  }
  
  button.textContent = 'Fetch';
  button.disabled = false;
}

async function saveBooking() {
  const selectedTravelers = Array.from(document.querySelectorAll('input[name="travelers"]:checked'))
    .map(cb => cb.value);
  
  if (selectedTravelers.length === 0) {
    alert('Please select at least one traveler');
    return;
  }
  
  const bookingData = {
    travelerId: selectedTravelers[0],
    bookingType: document.getElementById('bookingType').value,
    paymentType: document.getElementById('paymentType').value,
    cost: document.getElementById('cost').value,
    miles: document.getElementById('miles').value,
    fees: document.getElementById('fees').value,
    flightClass: document.getElementById('flightClass').value,
    secondaryClass: document.getElementById('secondaryClass').value,
    ticketEndDate: document.getElementById('ticketEndDate').value,
    ticketIssueDate: document.getElementById('ticketIssueDate').value,
    pnr: document.getElementById('pnr').value,
    status: 'active'
  };
  
  const outboundSegments = Array.from(document.getElementById('outboundSegments').children);
  const returnSegments = Array.from(document.getElementById('returnSegments').children);
  
  const segmentType1 = bookingData.bookingType === 'multicity' ? 'trip1' : 'outbound';
  const segmentType2 = bookingData.bookingType === 'multicity' ? 'trip2' : 'return';
  
  try {
    for (const travelerId of selectedTravelers) {
      bookingData.travelerId = travelerId;
      
      let bookingId;
      if (editingBookingId) {
        await updateBooking(editingBookingId, bookingData);
        bookingId = editingBookingId;
        await deleteBookingFlights(bookingId);
      } else {
        const newBooking = await createBooking(bookingData);
        bookingId = newBooking.id;
      }
      
      // Add outbound flights
      for (let i = 0; i < outboundSegments.length; i++) {
        const seg = outboundSegments[i];
        const flightNumber = seg.querySelector('.flight-number').value;
        if (flightNumber) {
          await createFlight({
            bookingId,
            segmentType: segmentType1,
            segmentOrder: i,
            flightNumber,
            flightDate: seg.querySelector('.flight-date').value,
            departureAirport: seg.querySelector('.dep-airport').value,
            arrivalAirport: seg.querySelector('.arr-airport').value,
            departureTime: seg.querySelector('.dep-time').value,
            arrivalTime: seg.querySelector('.arr-time').value,
            aircraftType: seg.querySelector('.aircraft').value,
            airline: seg.querySelector('.airline').value,
          });
        }
      }
      
      // Add return flights
      if (bookingData.bookingType !== 'oneway') {
        for (let i = 0; i < returnSegments.length; i++) {
          const seg = returnSegments[i];
          const flightNumber = seg.querySelector('.flight-number').value;
          if (flightNumber) {
            await createFlight({
              bookingId,
              segmentType: segmentType2,
              segmentOrder: i,
              flightNumber,
              flightDate: seg.querySelector('.flight-date').value,
              departureAirport: seg.querySelector('.dep-airport').value,
              arrivalAirport: seg.querySelector('.arr-airport').value,
              departureTime: seg.querySelector('.dep-time').value,
              arrivalTime: seg.querySelector('.arr-time').value,
              aircraftType: seg.querySelector('.aircraft').value,
              airline: seg.querySelector('.airline').value,
            });
          }
        }
      }
    }
    
    closeBookingModal();
    await loadBookings();
  } catch (error) {
    console.error('Error saving booking:', error);
    alert('Failed to save booking');
  }
}

function closeBookingModal() {
  document.getElementById('bookingModal').classList.remove('active');
  editingBookingId = null;
}

function cancelBooking(id) {
  cancelingBookingId = id;
  document.getElementById('cancelModal').classList.add('active');
}

async function confirmCancel() {
  const refundType = document.getElementById('refundType').value;
  const refundAmount = document.getElementById('refundAmount').value;
  const refundNotes = document.getElementById('refundNotes').value;
  
  await updateBooking(cancelingBookingId, {
    ...allBookings.find(b => b.id === cancelingBookingId),
    status: 'canceled',
    canceledAt: new Date().toISOString(),
    refundType,
    refundAmount,
    refundNotes
  });
  
  closeCancelModal();
  await loadBookings();
}

function closeCancelModal() {
  document.getElementById('cancelModal').classList.remove('active');
  document.getElementById('cancelForm').reset();
  cancelingBookingId = null;
}

async function deleteBookingConfirm(id) {
  if (confirm('Are you sure you want to delete this booking?')) {
    await deleteBooking(id);
    await loadBookings();
  }
}
