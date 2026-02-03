// Calendar page logic

let currentDate = new Date();
let allBookings = [];
let allTravelers = [];
let allFlights = [];

document.addEventListener('DOMContentLoaded', async () => {
  allBookings = await getBookings();
  allTravelers = await getTravelers();
  allFlights = await getFlights();
  renderCalendar();
});

function renderCalendar() {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  document.getElementById('calendarTitle').textContent = `${monthNames[month]} ${year}`;
  
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();
  
  const grid = document.getElementById('calendarGrid');
  grid.innerHTML = '';
  
  // Empty cells before first day
  for (let i = 0; i < startingDayOfWeek; i++) {
    const cell = document.createElement('div');
    cell.className = 'calendar-day empty';
    grid.appendChild(cell);
  }
  
  // Days of month
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const dateStr = date.toISOString().split('T')[0];
    const dayFlights = allFlights.filter(f => f.flight_date === dateStr);
    
    const isToday = new Date().toDateString() === date.toDateString();
    
    const cell = document.createElement('div');
    cell.className = `calendar-day ${isToday ? 'today' : ''}`;
    
    let html = `<div class="calendar-day-number">${day}</div>`;
    
    dayFlights.forEach(flight => {
      const booking = allBookings.find(b => b.id === flight.booking_id);
      const traveler = allTravelers.find(t => t.id === booking?.traveler_id);
      
      html += `
        <div class="calendar-flight" style="border-color: ${traveler?.color || '#8B7355'};">
          <div class="font-medium" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${traveler?.name || 'Unknown'}</div>
          <div style="color: #6b7280; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${flight.flight_number || ''}</div>
          <div style="color: #6b7280; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${booking?.pnr || ''}</div>
          <div style="color: #6b7280; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${flight.departure_airport} → ${flight.arrival_airport}</div>
        </div>
      `;
    });
    
    cell.innerHTML = html;
    grid.appendChild(cell);
  }
}

function previousMonth() {
  currentDate.setMonth(currentDate.getMonth() - 1);
  renderCalendar();
}

function nextMonth() {
  currentDate.setMonth(currentDate.getMonth() + 1);
  renderCalendar();
}

function goToToday() {
  currentDate = new Date();
  renderCalendar();
}
