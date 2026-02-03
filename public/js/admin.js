// Admin page logic

const ADMIN_PASSWORD = 'jamisonct9';
let allTravelers = [];
let editingTravelerId = null;

document.addEventListener('DOMContentLoaded', () => {
  // Check if already authenticated
  const auth = sessionStorage.getItem('admin_auth');
  if (auth === 'true') {
    showAdminPanel();
  }
});

function handleLogin(event) {
  event.preventDefault();
  const password = document.getElementById('password').value;
  
  if (password === ADMIN_PASSWORD) {
    sessionStorage.setItem('admin_auth', 'true');
    showAdminPanel();
  } else {
    document.getElementById('loginError').classList.remove('hidden');
  }
}

async function showAdminPanel() {
  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('adminPanel').classList.remove('hidden');
  await loadTravelers();
}

async function loadTravelers() {
  allTravelers = await getTravelers();
  renderTravelers();
}

function renderTravelers() {
  const container = document.getElementById('travelersList');
  
  if (allTravelers.length === 0) {
    container.innerHTML = '<p style="color: #6b7280;">No travelers yet. Add your first traveler above.</p>';
    return;
  }
  
  container.innerHTML = allTravelers.map(traveler => `
    <div style="display: flex; align-items: center; justify-between; padding: 1rem; border: 2px solid ${traveler.color}; border-radius: 0.5rem; margin-bottom: 0.75rem;">
      ${editingTravelerId === traveler.id ? `
        <div style="flex: 1; display: flex; align-items: center; gap: 0.75rem;">
          <input type="text" id="editName-${traveler.id}" value="${traveler.name}" style="flex: 1; padding: 0.25rem 0.75rem; border: 1px solid #d1d5db; border-radius: 0.375rem;">
          <input type="color" id="editColor-${traveler.id}" value="${traveler.color}" style="width: 48px; height: 32px; border-radius: 0.375rem; cursor: pointer;">
          <button onclick="saveEdit('${traveler.id}')" class="btn btn-primary" style="padding: 0.25rem 0.75rem; font-size: 0.875rem; background: #16a34a;">Save</button>
          <button onclick="cancelEdit()" class="btn btn-secondary" style="padding: 0.25rem 0.75rem; font-size: 0.875rem;">Cancel</button>
        </div>
      ` : `
        <div style="display: flex; align-items: center; gap: 0.75rem;">
          <div style="width: 16px; height: 16px; background: ${traveler.color}; border-radius: 0.25rem;"></div>
          <span class="font-medium" style="color: #1f2937;">${traveler.name}</span>
        </div>
        <div style="display: flex; gap: 0.5rem;">
          <button onclick="editTraveler('${traveler.id}')" class="text-sm" style="color: #2563eb; background: none; border: none; cursor: pointer;">Edit</button>
          <button onclick="deleteTravelerConfirm('${traveler.id}')" class="text-sm" style="color: #dc2626; background: none; border: none; cursor: pointer;">Delete</button>
        </div>
      `}
    </div>
  `).join('');
}

async function handleAddTraveler(event) {
  event.preventDefault();
  const name = document.getElementById('newTravelerName').value.trim();
  
  if (name) {
    await addTraveler(name);
    document.getElementById('addTravelerForm').reset();
    await loadTravelers();
  }
}

function editTraveler(id) {
  editingTravelerId = id;
  renderTravelers();
}

async function saveEdit(id) {
  const name = document.getElementById(`editName-${id}`).value.trim();
  const color = document.getElementById(`editColor-${id}`).value;
  
  if (name) {
    await updateTraveler(id, { name, color });
    editingTravelerId = null;
    await loadTravelers();
  }
}

function cancelEdit() {
  editingTravelerId = null;
  renderTravelers();
}

async function deleteTravelerConfirm(id) {
  if (confirm('Are you sure you want to delete this traveler? This will not delete their bookings.')) {
    await deleteTraveler(id);
    await loadTravelers();
  }
}
