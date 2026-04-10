import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { db, initDb } from './db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'mediflow_secret_key_2026';

app.use(cors());
app.use(express.json());

// Initialize Database
initDb()
  .then(() => console.log('SQLite Database Initialized'))
  .catch((err) => console.error('Failed to initialize database:', err));

// --- Auth Routes ---

// Register
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    db.run(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, 'User'],
      function (err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ message: 'User already exists' });
          }
          return res.status(500).json({ message: 'Internal server error' });
        }
        const user = { id: this.lastID, name, email, role: 'User' };
        const token = jwt.sign(user, JWT_SECRET, { expiresIn: '7d' });
        res.status(201).json({ user, token });
      }
    );
  } catch (err) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
    if (err || !user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    const { password: _, ...userWithoutPassword } = user;
    const token = jwt.sign(userWithoutPassword, JWT_SECRET, { expiresIn: '7d' });
    res.json({ user: userWithoutPassword, token });
  });
});

// --- Inventory Routes ---

// Get all medicines
app.get('/api/medicines', (req, res) => {
  db.all('SELECT * FROM medicines', (err, rows) => {
    if (err) return res.status(500).json({ message: 'Internal server error' });
    res.json(rows);
  });
});

// Add medicine
app.post('/api/medicines', (req, res) => {
  const { id, name, category, quantity, unit, price, expiry, supplier, batchNumber, description, status } = req.body;
  db.run(
    'INSERT INTO medicines (id, name, category, quantity, unit, price, expiry, supplier, batchNumber, description, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [id, name, category, quantity, unit, price, expiry, supplier, batchNumber, description, status],
    (err) => {
      if (err) return res.status(500).json({ message: 'Internal server error' });
      res.status(201).json({ message: 'Medicine added' });
    }
  );
});

// Update medicine
app.put('/api/medicines/:id', (req, res) => {
  const { name, category, quantity, unit, price, expiry, supplier, batchNumber, description, status } = req.body;
  db.run(
    'UPDATE medicines SET name = ?, category = ?, quantity = ?, unit = ?, price = ?, expiry = ?, supplier = ?, batchNumber = ?, description = ?, status = ? WHERE id = ?',
    [name, category, quantity, unit, price, expiry, supplier, batchNumber, description, status, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ message: 'Internal server error' });
      res.json({ message: 'Medicine updated' });
    }
  );
});

// Delete medicine
app.delete('/api/medicines/:id', (req, res) => {
  db.run('DELETE FROM medicines WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ message: 'Internal server error' });
    res.json({ message: 'Medicine deleted' });
  });
});

// --- Activity Routes ---

// Get all activity
app.get('/api/activity', (req, res) => {
  db.all('SELECT * FROM activity ORDER BY timestamp DESC LIMIT 20', (err, rows) => {
    if (err) return res.status(500).json({ message: 'Internal server error' });
    res.json(rows);
  });
});

// Add activity
app.post('/api/activity', (req, res) => {
  const { id, type, medicineName, medicineId, timestamp, details } = req.body;
  db.run(
    'INSERT INTO activity (id, type, medicineName, medicineId, timestamp, details) VALUES (?, ?, ?, ?, ?, ?)',
    [id, type, medicineName, medicineId, timestamp, details],
    (err) => {
      if (err) return res.status(500).json({ message: 'Internal server error' });
      res.status(201).json({ message: 'Activity logged' });
    }
  );
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
