const leadForm = document.getElementById('lead-form');
const loginForm = document.getElementById('login-form');
const dashboardSection = document.getElementById('dashboard-section');
const leadList = document.getElementById('lead-list');
const loginStatus = document.getElementById('login-status');
const leadFormStatus = document.getElementById('lead-form-status');
const logoutBtn = document.getElementById('logout-btn');
const leadCount = document.getElementById('lead-count');
const statTotal = document.getElementById('stat-total');
const statNew = document.getElementById('stat-new');
const statContacted = document.getElementById('stat-contacted');
const statConverted = document.getElementById('stat-converted');
const statConversion = document.getElementById('stat-conversion');
const searchBox = document.getElementById('search-box');
const filterStatus = document.getElementById('filter-status');
const openContact = document.getElementById('open-contact');

let adminToken = sessionStorage.getItem('crm-admin-token');
let allLeads = [];

function showDashboard() {
  dashboardSection.classList.remove('hidden');
}

function hideDashboard() {
  dashboardSection.classList.add('hidden');
}

function updateStatusMessage(element, message, isError = false) {
  element.textContent = message;
  element.style.color = isError ? '#b91c1c' : '#0f5132';
}

async function fetchLeads() {
  if (!adminToken) return;

  const response = await fetch('/api/leads', {
    headers: { Authorization: `Bearer ${adminToken}` }
  });

  if (!response.ok) {
    hideDashboard();
    sessionStorage.removeItem('crm-admin-token');
    return;
  }

  const leads = await response.json();
  allLeads = leads;
  renderLeadDashboard(leads);
}

function renderLeadDashboard(leads) {
  leadList.innerHTML = '';
  leadCount.textContent = `${leads.length} leads stored`;
  
  const total = leads.length;
  const newCount = leads.filter((lead) => lead.status === 'new').length;
  const contactedCount = leads.filter((lead) => lead.status === 'contacted').length;
  const convertedCount = leads.filter((lead) => lead.status === 'converted').length;
  
  statTotal.textContent = total;
  statNew.textContent = newCount;
  statContacted.textContent = contactedCount;
  statConverted.textContent = convertedCount;
  
  const conversionRate = total > 0 ? Math.round((convertedCount / total) * 100) : 0;
  statConversion.textContent = `${conversionRate}%`;

  if (leads.length === 0) {
    leadList.innerHTML = '<p>No leads yet. Use the contact form to create a new lead.</p>';
    return;
  }

  leads.forEach((lead) => {
    const card = document.createElement('article');
    card.className = 'lead-card';
    card.innerHTML = `
      <header>
        <div>
          <h3>${lead.name}</h3>
          <p>${lead.email}</p>
        </div>
        <span class="status-chip">${lead.status.toUpperCase()}</span>
      </header>
      <div class="lead-info">
        <div><strong>Source</strong><br>${lead.source}</div>
        <div><strong>Created</strong><br>${new Date(lead.createdAt).toLocaleString()}</div>
      </div>
      <p>${lead.message}</p>
      <div class="note-box">
        <select data-id="${lead.id}" class="status-select">
          <option value="new" ${lead.status === 'new' ? 'selected' : ''}>New</option>
          <option value="contacted" ${lead.status === 'contacted' ? 'selected' : ''}>Contacted</option>
          <option value="converted" ${lead.status === 'converted' ? 'selected' : ''}>Converted</option>
        </select>
        <textarea data-note-id="${lead.id}" placeholder="Add a follow-up note"></textarea>
        <button data-add-note="${lead.id}" class="btn secondary">Add Note</button>
        <button data-delete-id="${lead.id}" class="btn delete-btn">Delete</button>
      </div>
      <div class="note-list">
        ${lead.notes.map((note) => `<div class="note-item"><p>${note.text}</p><span>${new Date(note.createdAt).toLocaleString()}</span></div>`).join('')}
      </div>
    `;

    leadList.appendChild(card);
  });

  attachLeadActions();
}

function attachLeadActions() {
  const statusSelects = document.querySelectorAll('.status-select');
  const noteButtons = document.querySelectorAll('[data-add-note]');
  const deleteButtons = document.querySelectorAll('[data-delete-id]');

  statusSelects.forEach((select) => {
    select.addEventListener('change', async (event) => {
      const id = event.target.dataset.id;
      const status = event.target.value;
      await updateLeadStatus(id, status);
    });
  });

  noteButtons.forEach((button) => {
    button.addEventListener('click', async () => {
      const id = button.dataset.addNote;
      const textarea = document.querySelector(`textarea[data-note-id="${id}"]`);
      const note = textarea.value.trim();
      if (!note) return;
      await addLeadNote(id, note);
      textarea.value = '';
    });
  });

  deleteButtons.forEach((button) => {
    button.addEventListener('click', async () => {
      const id = button.dataset.deleteId;
      if (confirm('Are you sure you want to delete this lead?')) {
        await deleteLead(id);
      }
    });
  });
}

async function updateLeadStatus(id, status) {
  const response = await fetch(`/api/leads/${id}/status`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    },
    body: JSON.stringify({ status })
  });

  if (response.ok) {
    await fetchLeads();
  }
}

async function addLeadNote(id, note) {
  const response = await fetch(`/api/leads/${id}/notes`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    },
    body: JSON.stringify({ note })
  });

  if (response.ok) {
    await fetchLeads();
  }
}

async function deleteLead(id) {
  const response = await fetch(`/api/leads/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` }
  });

  if (response.ok) {
    await fetchLeads();
  }
}

function filterAndSearchLeads() {
  const searchTerm = searchBox.value.toLowerCase();
  const statusFilter = filterStatus.value;

  const filtered = allLeads.filter((lead) => {
    const matchesSearch = lead.name.toLowerCase().includes(searchTerm) || lead.email.toLowerCase().includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  renderLeadDashboard(filtered);
}

leadForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  leadFormStatus.textContent = '';

  const formData = new FormData(leadForm);
  const payload = {
    name: formData.get('name'),
    email: formData.get('email'),
    source: formData.get('source'),
    message: formData.get('message')
  };

  const response = await fetch('/api/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (response.ok) {
    leadForm.reset();
    updateStatusMessage(leadFormStatus, 'Lead submitted successfully.');
  } else {
    const result = await response.json();
    updateStatusMessage(leadFormStatus, result.message || 'Failed to submit lead.', true);
  }
});

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  loginStatus.textContent = '';

  const formData = new FormData(loginForm);
  const payload = {
    username: formData.get('username'),
    password: formData.get('password')
  };

  const response = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const result = await response.json();
  if (response.ok) {
    adminToken = result.token;
    sessionStorage.setItem('crm-admin-token', adminToken);
    loginStatus.textContent = 'Login successful. Loading dashboard...';
    loginStatus.style.color = '#0f5132';
    showDashboard();
    await fetchLeads();
  } else {
    updateStatusMessage(loginStatus, result.message || 'Login failed.', true);
  }
});

logoutBtn.addEventListener('click', () => {
  sessionStorage.removeItem('crm-admin-token');
  adminToken = null;
  hideDashboard();
});

openContact.addEventListener('click', () => {
  window.scrollTo({ top: 160, behavior: 'smooth' });
});

searchBox.addEventListener('input', filterAndSearchLeads);
filterStatus.addEventListener('change', filterAndSearchLeads);

if (adminToken) {
  showDashboard();
  fetchLeads();
}
