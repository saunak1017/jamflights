// Canceled bookings page logic

let allBookings = [];
let allTravelers = [];
let allFlights = [];
let expandedBooking = null;

document.addEventListener('DOMContentLoaded', async () => {
  allBookings = await getBookings();
  allTravelers = await getTravelers();
  allFlights = await getFlights();
  renderCanceled();
});

function renderCanceled() {
  const container = document.getElementById('canceledList');
  const canceled = allBookings.filter(b => b.status === 'canceled');
  
  if (canceled.length === 0) {
    container.innerHTML = '<div class="card" style="text-align: center; padding: 3rem;"><p style="color: #6b7280;">No canceled bookings.</p></div>';
    return;
  }
  
  container.innerHTML = canceled.map(booking => {
    const traveler = allTravelers.find(t => t.id === booking.traveler_id);
    const flights = allFlights.filter(f => f.booking_id === booking.id);
    const isExpanded = expandedBooking === booking.id;
    
    const route = getRouteSummary(booking, flights);
    const cost = getCostDisplay(booking);
    
    return `
      <div class="booking-card" style="border-color: ${traveler?.color || '#8B7355'}; opacity: 0.75;" id="canceled-${booking.id}">
        <div class="booking-card-header" onclick="toggleCanceled('${booking.id}')">
          <div class="flex-between">
            <div style="flex: 1;">
              <div class="booking-card-title">
                ${route}
                <span class="text-sm" style="color: #6b7280;">${booking.pnr || ''}</span>
                <span style="padding: 0.25rem 0.5rem; background: #fee2e2; color: #991b1b; font-size: 0.75rem; border-radius: 0.25rem; margin-left: 0.5rem;">Canceled</span>
              </div>
              <div class="booking-card-meta">
                <span>${traveler?.name || 'Unknown'}</span>
                <span>•</span>
                <span class="font-medium">${cost}</span>
                <span>•</span>
                <span>Canceled on ${new Date(booking.canceled_at).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>
        ${isExpanded ? `
          <div class="booking-card-body" style="display: block;">
            <div class="mt-4" style="padding: 1rem; background: #faf8f5; border-radius: 0.375rem;">
              <h4 class="text-sm font-semibold" style="margin-bottom: 0.5rem;">Refund Information</h4>
              <div style="font-size: 0.875rem;">
                ${booking.refund_type ? `
                  <div><span class="font-medium">Refund Type:</span> ${
                    booking.refund_type === 'ecredit' ? 'eCredit' :
                    booking.refund_type === 'card' ? 'Refund to Card' :
                    'No Refund'
                  }</div>
                ` : ''}
                ${booking.refund_amount ? `<div><span class="font-medium">Refund Amount:</span> $${booking.refund_amount}</div>` : ''}
                ${booking.refund_notes ? `<div><span class="font-medium">Notes:</span> ${booking.refund_notes}</div>` : ''}
              </div>
            </div>
            
            <div class="mt-4" style="padding-top: 1rem; border-top: 1px solid #f3f4f6;">
              <h4 class="text-sm font-semibold" style="margin-bottom: 0.5rem;">Original Booking Details</h4>
              <div style="font-size: 0.875rem;">
                ${flights.map(f => `
                  <div style="margin-bottom: 0.75rem;">
                    <div><span class="font-medium">${f.departure_airport} → ${f.arrival_airport}</span></div>
                    <div style="color: #6b7280;">
                      ${f.flight_number} • ${new Date(f.flight_date).toLocaleDateString()} • 
                      ${f.departure_time} - ${f.arrival_time}
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }).join('');
}

function toggleCanceled(id) {
  expandedBooking = expandedBooking === id ? null : id;
  renderCanceled();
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
