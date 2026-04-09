const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4000;
const DATA_FILE = path.join(__dirname, 'data', 'db.json');
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS = process.env.ADMIN_PASS || 'password123';
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'crm-admin-token-2026';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

async function readDatabase() {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    return { leads: [] };
  }
}

async function writeDatabase(data) {
  await fs.mkdir(path.join(__dirname, 'data'), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

function generateId() {
  return `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

function ensureAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace('Bearer ', '').trim();
  if (token === ADMIN_TOKEN) {
    return next();
  }
  return res.status(401).json({ message: 'Unauthorized: invalid token' });
}

app.post('/api/leads', async (req, res) => {
  const { name, email, source, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ message: 'Name, email, and message are required.' });
  }

  const data = await readDatabase();
  const newLead = {
    id: generateId(),
    name,
    email,
    source: source || 'Website Contact Form',
    message,
    status: 'new',
    notes: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  data.leads.unshift(newLead);
  await writeDatabase(data);

  res.status(201).json({ message: 'Lead saved successfully.', lead: newLead });
});

app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  if (username === ADMIN_USER && password === ADMIN_PASS) {
    return res.json({ token: ADMIN_TOKEN, message: 'Login successful.' });
  }
  return res.status(401).json({ message: 'Invalid admin credentials.' });
});

app.get('/api/leads', ensureAuth, async (req, res) => {
  const data = await readDatabase();
  res.json(data.leads);
});

app.put('/api/leads/:id/status', ensureAuth, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const allowed = ['new', 'contacted', 'converted'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ message: 'Status must be new, contacted, or converted.' });
  }

  const data = await readDatabase();
  const lead = data.leads.find((item) => item.id === id);
  if (!lead) {
    return res.status(404).json({ message: 'Lead not found.' });
  }

  lead.status = status;
  lead.updatedAt = new Date().toISOString();
  await writeDatabase(data);
  res.json({ message: 'Status updated.', lead });
});

app.put('/api/leads/:id/notes', ensureAuth, async (req, res) => {
  const { id } = req.params;
  const { note } = req.body;
  if (!note || note.trim().length === 0) {
    return res.status(400).json({ message: 'Note text is required.' });
  }

  const data = await readDatabase();
  const lead = data.leads.find((item) => item.id === id);
  if (!lead) {
    return res.status(404).json({ message: 'Lead not found.' });
  }

  lead.notes.push({
    id: `${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    text: note.trim(),
    createdAt: new Date().toISOString()
  });
  lead.updatedAt = new Date().toISOString();
  await writeDatabase(data);
  res.json({ message: 'Note added.', lead });
});

app.delete('/api/leads/:id', ensureAuth, async (req, res) => {
  const { id } = req.params;

  const data = await readDatabase();
  const index = data.leads.findIndex((item) => item.id === id);
  if (index === -1) {
    return res.status(404).json({ message: 'Lead not found.' });
  }

  const deleted = data.leads.splice(index, 1);
  await writeDatabase(data);
  res.json({ message: 'Lead deleted.', lead: deleted[0] });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Client Lead CRM running on http://localhost:${PORT}`);
});
