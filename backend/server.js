const express = require('express');
const cors = require('cors');
const multer = require('multer');
const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();

// ✅✅✅ التعديل الأول: السماح للجميع بالدخول (CORS مفتوح) ✅✅✅
app.use(cors({
    origin: true, // يسمح لأي رابط بالدخول (جوال، لابتوب، الخ)
    credentials: true // يسمح بمرور التوكن والبيانات
}));

app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const upload = multer({ dest: path.join(__dirname, 'uploads/') });
const db = new Database(path.join(__dirname, 'db.sqlite3'));

// Secret for JWT (in production use env var)
const JWT_SECRET = process.env.JWT_SECRET || 'replace_this_with_a_real_secret';

// إنشاء الجداول إذا لم تكن موجودة
db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  isAdmin INTEGER DEFAULT 0, -- 0 for user, 1 for admin
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS licenses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  national_id TEXT NOT NULL,
  activity TEXT NOT NULL,
  location TEXT,
  status TEXT DEFAULT 'Pending', -- الحالة الافتراضية للطلب
  comments TEXT, -- عمود جديد للتعليقات
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  documents TEXT,
  license_type TEXT,
  FOREIGN KEY (user_id) REFERENCES users (id)
);
`);

// --- دوال مساعدة ---
function generateToken(user) {
  return jwt.sign({ id: user.id, username: user.username, isAdmin: user.isAdmin }, JWT_SECRET, { expiresIn: '7d' });
}

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ success: false, error: 'No token provided' });
  const parts = auth.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') return res.status(401).json({ success: false, error: 'Invalid token format' });
  const token = parts[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload; 
    next();
  } catch (err) {
    return res.status(401).json({ success: false, error: 'Invalid or expired token' });
  }
}

function adminOnlyMiddleware(req, res, next) {
    if (!req.user || !req.user.isAdmin) {
      return res.status(403).json({ success: false, message: 'Forbidden: Admin access required' });
    }
    next();
}


// --- نقاط الوصول (API Endpoints) ---

// Register
app.post('/api/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ success: false, error: 'Missing username or password' });
  const now = new Date().toISOString();
  const hashed = await bcrypt.hash(password, 10);
  try {
    const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
    const isAdmin = userCount === 0 ? 1 : 0;

    const stmt = db.prepare('INSERT INTO users (username, password, isAdmin, created_at) VALUES (?, ?, ?, ?)');
    const info = stmt.run(username, hashed, isAdmin, now);
    const user = { id: info.lastInsertRowid, username, isAdmin };
    const token = generateToken(user);
    res.status(201).json({ success: true, user: { id: user.id, username: user.username, isAdmin: !!user.isAdmin }, token });
  } catch (err) {
    if (err.message && err.message.includes('UNIQUE')) {
      return res.status(409).json({ success: false, error: 'Username already exists' }); 
    }
    console.error("Registration Error:", err);
    res.status(500).json({ success: false, error: 'Server error during registration' });
  }
});

// Login
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ success: false, error: 'Missing username or password' });
  try {
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
    if (!user) return res.status(401).json({ success: false, error: 'Invalid credentials' }); 
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ success: false, error: 'Invalid credentials' }); 
    const token = generateToken(user);
    res.json({ success: true, user: { id: user.id, username: user.username, isAdmin: !!user.isAdmin }, token });
  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).json({ success: false, error: 'Server error during login' });
  }
});

// Whoami (Get current user info)
app.get('/api/me', authMiddleware, (req, res) => {
  try {
    const user = db.prepare('SELECT id, username, isAdmin, created_at FROM users WHERE id = ?').get(req.user.id);
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    res.json({ success: true, user: { ...user, isAdmin: !!user.isAdmin } }); 
  } catch (err) {
    console.error("Get Me Error:", err);
    res.status(500).json({ success: false, error: 'Server error fetching user data' });
  }
});

// Create license request (authenticated)
app.post('/api/licenses', authMiddleware, upload.array('documents', 6), (req, res) => {
  try {
    const { name, national_id, activity, location, license_type } = req.body;
    if (!name || !national_id || !activity || !license_type) {
        return res.status(400).json({ success: false, error: 'Missing required license fields' });
    }
    const docs = (req.files || []).map(f => `/uploads/${f.filename}`).join(','); 
    const now = new Date().toISOString();
    const stmt = db.prepare('INSERT INTO licenses (user_id, name, national_id, activity, location, status, created_at, documents, license_type) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
    const info = stmt.run(req.user.id, name, national_id, activity, location || '', 'Pending', now, docs, license_type);
    const id = info.lastInsertRowid;
    return res.status(201).json({ success: true, id }); 
  } catch (err) {
    console.error("Create License Error:", err);
    res.status(500).json({ success: false, error: 'Server error creating license request' });
  }
});

// Get licenses (my licenses for users, all for admin)
app.get('/api/licenses', authMiddleware, (req, res) => {
  try {
    let rows;
    if (req.user && req.user.isAdmin) {
       rows = db.prepare(`
              SELECT l.*, u.username
              FROM licenses l
              JOIN users u ON l.user_id = u.id
              ORDER BY l.created_at DESC
          `).all();
    } else {
      rows = db.prepare('SELECT * FROM licenses WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);
    }
    res.json({ success: true, items: rows });
  } catch (err) {
    console.error("Get Licenses Error:", err);
    res.status(500).json({ success: false, error: 'Server error fetching licenses' });
  }
});


// Payment simulation (for user)
app.post('/api/licenses/:id/pay', authMiddleware, (req, res) => {
  const id = req.params.id;
  try {
    const stmt = db.prepare('UPDATE licenses SET status = ? WHERE id = ? AND user_id = ?');
    const info = stmt.run('Paid', id, req.user.id);
    if (info.changes === 0) {
      return res.status(404).json({ success: false, message: 'License request not found or you do not own it.' });
    }
    res.json({ success: true, message: 'Payment simulated. Status set to Paid.' });
  } catch (err) {
    console.error("Payment Simulation Error:", err);
    res.status(500).json({ success: false, error: 'Server error during payment simulation' });
  }
});

app.get('/api/areas', (req, res) => {
  res.json({ success: true, areas: [
    { id: 1, name: 'Commercial Zone A', allowed: ['food', 'retail'], coords: [24.7, 46.7] },
    { id: 2, name: 'Industrial Zone B', allowed: ['manufacturing'], coords: [24.71, 46.71] },
    { id: 3, name: 'Residential Zone C', allowed: ['home office'], coords: [24.69, 46.72] }
  ]});
});


// --- ✅ نقطة الوصول الجديدة لتحديث حالة الطلب (للمشرف فقط) ---
app.patch('/api/licenses/:id/status', authMiddleware, adminOnlyMiddleware, (req, res) => {
  const licenseId = req.params.id;
  const { status, comments } = req.body;

  const validStatuses = ['Pending', 'Approved', 'Rejected', 'Under Review', 'Paid']; 
  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status provided' });
  }

  try {
    let sql = `UPDATE licenses SET status = ?`;
    const params = [status];

    if (comments !== undefined) {
      sql += `, comments = ?`; 
      params.push(comments);
    }

    sql += ` WHERE id = ?`;
    params.push(licenseId);

    const stmt = db.prepare(sql);
    const info = stmt.run(params);

    if (info.changes === 0) {
      return res.status(404).json({ success: false, message: 'License request not found' });
    }

    console.log(`License ${licenseId} status updated to ${status} by admin ${req.user.username}`);
    const updatedLicense = db.prepare('SELECT * FROM licenses WHERE id = ?').get(licenseId);
    res.json({ success: true, message: `License ${licenseId} status updated successfully`, license: updatedLicense });

  } catch (err) {
    console.error("Error updating license status:", err.message);
    res.status(500).json({ success: false, message: 'Database error while updating status' });
  }
});


const PORT = process.env.PORT || 4000;

// --- إنشاء المستخدم المشرف تلقائياً عند بدء التشغيل ---
(async () => {
  const adminUsername = "Rate";
  const adminPassword = "0670"; 
  try {
    const existingAdmin = db.prepare('SELECT id FROM users WHERE username = ? AND isAdmin = 1').get(adminUsername);
    if (!existingAdmin) {
      const hashed = await bcrypt.hash(adminPassword, 10);
      db.prepare('INSERT INTO users (username, password, isAdmin, created_at) VALUES (?, ?, 1, ?)')
        .run(adminUsername, hashed, new Date().toISOString());
      console.log(`✅ Admin user created (username: ${adminUsername}, password: ${adminPassword})`);
    } else {
      console.log("ℹ️ Admin user already exists.");
    }
  } catch (e) {
    if (e.message.includes('UNIQUE constraint failed')) {
        console.warn(`⚠️ Username "${adminUsername}" already exists but might not be admin. Ensure an admin account exists.`);
    } else {
        console.error("⚠️ Error checking/creating admin user:", e.message);
    }
  }
})();

// ✅✅✅ التعديل الثاني: السيرفر يسمع على الشبكة (0.0.0.0) وليس فقط محلياً ✅✅✅
app.listen(PORT, '0.0.0.0', () => console.log(`Backend listening on http://0.0.0.0:${PORT}`));

