import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.resolve(__dirname, 'groupboost.db');
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

const JWT_SECRET = process.env.JWT_SECRET || 'groupboost_cryptographically_secure_secret_key_2026_!@#$';
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || 'YOUR_TELEGRAM_BOT_TOKEN';
const TELEGRAM_WEBHOOK_SECRET = process.env.TELEGRAM_WEBHOOK_SECRET || 'groupboost_webhook_secret_2026';

function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      username TEXT UNIQUE,
      email TEXT UNIQUE NOT NULL,
      role TEXT NOT NULL DEFAULT 'CUSTOMER',
      password_hash TEXT NOT NULL,
      telegram_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS telegram_links (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER,
      link_code TEXT UNIQUE NOT NULL,
      telegram_id TEXT,
      status TEXT DEFAULT 'Pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(customer_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      action TEXT NOT NULL,
      details TEXT,
      ip_address TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS wallets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER UNIQUE,
      currency TEXT DEFAULT 'USD',
      available_balance REAL DEFAULT 100.0,
      pending_balance REAL DEFAULT 0.0,
      total_deposits REAL DEFAULT 0.0,
      total_withdrawals REAL DEFAULT 0.0,
      total_spent REAL DEFAULT 0.0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(customer_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS financial_ledger (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      wallet_id INTEGER,
      customer_id INTEGER,
      transaction_type TEXT NOT NULL,
      amount REAL NOT NULL,
      currency TEXT DEFAULT 'USD',
      reference_id TEXT UNIQUE,
      previous_balance REAL NOT NULL,
      new_balance REAL NOT NULL,
      description TEXT,
      status TEXT DEFAULT 'Completed',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(wallet_id) REFERENCES wallets(id),
      FOREIGN KEY(customer_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS wallet_transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER,
      type TEXT NOT NULL,
      amount REAL NOT NULL,
      description TEXT,
      status TEXT DEFAULT 'Pending Review',
      reference TEXT UNIQUE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(customer_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS withdrawal_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      marketer_id INTEGER,
      amount REAL NOT NULL,
      payment_method TEXT,
      payment_info TEXT,
      status TEXT DEFAULT 'Pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(marketer_id) REFERENCES marketers(id)
    );

    CREATE TABLE IF NOT EXISTS refunds (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      campaign_id INTEGER,
      customer_id INTEGER,
      amount REAL NOT NULL,
      reason TEXT,
      status TEXT DEFAULT 'Approved',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(campaign_id) REFERENCES campaigns(id),
      FOREIGN KEY(customer_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS packages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      duration_days INTEGER NOT NULL,
      description TEXT,
      features TEXT,
      status TEXT DEFAULT 'Active'
    );

    CREATE TABLE IF NOT EXISTS campaigns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER,
      group_name TEXT NOT NULL,
      group_url TEXT NOT NULL,
      campaign_type TEXT NOT NULL,
      package_name TEXT NOT NULL,
      budget REAL NOT NULL,
      currency TEXT DEFAULT 'USD',
      start_date TEXT,
      end_date TEXT,
      target_subscribers INTEGER,
      current_results INTEGER DEFAULT 0,
      status TEXT DEFAULT 'Under Review',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(customer_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS coupons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      type TEXT NOT NULL,
      value REAL NOT NULL,
      min_order REAL DEFAULT 0,
      max_uses INTEGER DEFAULT 100,
      used_count INTEGER DEFAULT 0,
      expires_at TEXT,
      status TEXT DEFAULT 'Active'
    );

    CREATE TABLE IF NOT EXISTS marketers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE,
      marketer_code TEXT UNIQUE NOT NULL,
      total_referrals INTEGER DEFAULT 0,
      active_referrals INTEGER DEFAULT 0,
      total_earnings REAL DEFAULT 0,
      pending_earnings REAL DEFAULT 0,
      available_earnings REAL DEFAULT 0,
      conversion_rate TEXT DEFAULT '0%',
      FOREIGN KEY(user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS commissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      marketer_id INTEGER,
      campaign_id INTEGER,
      customer_name TEXT,
      amount REAL NOT NULL,
      status TEXT DEFAULT 'Available',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(marketer_id) REFERENCES marketers(id)
    );

    CREATE TABLE IF NOT EXISTS support_tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER,
      subject TEXT NOT NULL,
      status TEXT DEFAULT 'Open',
      priority TEXT DEFAULT 'Normal',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      messages TEXT
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      time TEXT,
      read INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (userCount.count === 0) {
    console.log('Seeding Production Acceptance Testing records...');
    const defaultPass = bcrypt.hashSync('GroupBoost2026!', 10);

    const insertUser = db.prepare('INSERT INTO users (id, name, username, email, role, password_hash, telegram_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    insertUser.run(1, 'مدير النظام العام', 'superadmin', 'admin@groupboost.sa', 'SUPER_ADMIN', defaultPass, '@super_admin', '2026-01-10');
    insertUser.run(2, 'محمد القحطاني', 'mohammed', 'mohammed@crypto.net', 'CUSTOMER', defaultPass, '@mohammed_crypto', '2026-02-01');
    insertUser.run(3, 'سارة الدوسري', 'saramarketer', 'sara@marketing.io', 'MARKETER', defaultPass, '@sara_market', '2026-02-05');
    insertUser.run(4, 'خالد العمري', 'khaled', 'khaled@traders.ae', 'CUSTOMER', defaultPass, '@khaled_trader', '2026-02-10');

    // Wallets
    const insertWallet = db.prepare('INSERT INTO wallets (customer_id, available_balance, total_deposits, total_spent) VALUES (?, ?, ?, ?)');
    insertWallet.run(2, 1250.00, 1500.00, 250.00);
    insertWallet.run(4, 420.50, 500.00, 79.50);

    // Packages
    const insertPkg = db.prepare('INSERT INTO packages (id, name, price, duration_days, description, features, status) VALUES (?, ?, ?, ?, ?, ?, ?)');
    insertPkg.run(1, 'باقة البداية (STARTER)', 199, 15, 'مثالية للمجموعات الجديدة والراغبة في دفعة انطلاق أولية.', JSON.stringify(['ترويج في 5 قنوات شريكة', 'تقرير أداء يومي']), 'Active');
    insertPkg.run(2, 'باقة النمو (GROWTH)', 450, 30, 'الخيار الأفضل للمجموعات المتوسطة الساعية لنمو متسارع.', JSON.stringify(['ترويج في 15 قناة شريكة', 'تقارير فورية متقدمة']), 'Active');
    insertPkg.run(3, 'باقة الاحتراف (PROFESSIONAL)', 950, 30, 'للقنوات الكبرى وأصحاب المشاريع التجارية الطموحة.', JSON.stringify(['ترويج في 40 قناة كبرى', 'إدارة حملات مخصصة']), 'Active');
    insertPkg.run(4, 'باقة الأعمال (BUSINESS)', 1800, 60, 'حلول مؤسسية شاملة للهيئات والشركات الكبرى.', JSON.stringify(['وصول غير محدود لشبكة القنوات', 'حملات ترويج متبادل']), 'Active');

    // Campaigns
    const insertCamp = db.prepare('INSERT INTO campaigns (id, customer_id, group_name, group_url, campaign_type, package_name, budget, currency, start_date, end_date, target_subscribers, current_results, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    insertCamp.run(1, 2, 'مجتمع العملات الرقمية الخليجي', 'https://t.me/GulfCryptoHub', 'إعلانات ترويجية', 'باقة النمو (GROWTH)', 450, 'USD', '2026-03-01', '2026-03-15', 2500, 1820, 'Running', '2026-03-01');
    insertCamp.run(2, 2, 'تداول الأسهم السعودية Live', 'https://t.me/SaudiStocksLive', 'ترويج متبادل', 'باقة الاحتراف (PROFESSIONAL)', 950, 'USD', '2026-03-05', '2026-03-25', 6000, 4150, 'Running', '2026-03-05');

    // Coupons
    const insertCoupon = db.prepare('INSERT INTO coupons (id, code, type, value, min_order, max_uses, used_count, expires_at, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
    insertCoupon.run(1, 'WELCOME10', 'percentage', 10, 100, 500, 142, '2026-12-31', 'Active');
    insertCoupon.run(2, 'BOOST50', 'fixed', 50, 400, 100, 88, '2026-06-30', 'Active');

    // Marketer
    db.prepare('INSERT INTO marketers (user_id, marketer_code, total_referrals, active_referrals, total_earnings, pending_earnings, available_earnings, conversion_rate) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(3, 'SARA2026', 84, 32, 1420.00, 280.00, 1140.00, '14.2%');

    console.log('PAT seed data completed.');
  }
}

initDatabase();

async function startServer() {
  const app = express();
  app.use(express.json());

  const logAudit = (userId: number | null, action: string, details: string, ip: string) => {
    try {
      db.prepare('INSERT INTO audit_logs (user_id, action, details, ip_address) VALUES (?, ?, ?, ?)').run(userId, action, details, ip);
    } catch (e) {
      console.error('Audit log error:', e);
    }
  };

  const verifyTokenAndRole = (allowedRoles: string[]) => {
    return (req: any, res: any, next: any) => {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'غير مصرح لك بالوصول، يرجى تسجيل الدخول' });
      }

      const token = authHeader.split(' ')[1];
      const revoked = db.prepare('SELECT id FROM revoked_tokens WHERE token = ?').get(token);
      if (revoked) {
        return res.status(401).json({ error: 'انتهت صلاحية الجلسة' });
      }

      try {
        const decoded = jwt.verify(token, JWT_SECRET) as any;
        const user = db.prepare('SELECT id, name, email, role FROM users WHERE id = ?').get(decoded.id) as any;
        if (!user) {
          return res.status(401).json({ error: 'المستخدم غير موجود' });
        }

        if (!allowedRoles.includes(user.role)) {
          return res.status(403).json({ error: 'ليس لديك الصلاحية الكافية للقيام بهذه العملية' });
        }

        req.user = user;
        next();
      } catch (err: any) {
        return res.status(401).json({ error: 'رمز الجلسة غير صالح' });
      }
    };
  };

  // --- REPORTS EXPORT ENDPOINTS (PDF, Excel, CSV) ---
  app.get('/api/reports/export/:format', verifyTokenAndRole(['SUPER_ADMIN', 'ADMIN']), (req, res) => {
    const format = req.params.format.toLowerCase();
    const campaigns = db.prepare('SELECT * FROM campaigns').all() as any[];

    if (format === 'csv') {
      let csv = 'ID,Customer ID,Group Name,Campaign Type,Budget,Status,Created At\n';
      campaigns.forEach(c => {
        csv += `${c.id},${c.customer_id},"${c.group_name}","${c.campaign_type}",${c.budget},${c.status},${c.created_at}\n`;
      });
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="groupboost_report.csv"');
      return res.send(csv);
    } else if (format === 'excel') {
      let html = '<table><tr><th>ID</th><th>Customer ID</th><th>Group Name</th><th>Type</th><th>Budget</th><th>Status</th></tr>';
      campaigns.forEach(c => {
        html += `<tr><td>${c.id}</td><td>${c.customer_id}</td><td>${c.group_name}</td><td>${c.campaign_type}</td><td>${c.budget}</td><td>${c.status}</td></tr>`;
      });
      html += '</table>';
      res.setHeader('Content-Type', 'application/vnd.ms-excel');
      res.setHeader('Content-Disposition', 'attachment; filename="groupboost_report.xls"');
      return res.send(html);
    } else if (format === 'pdf') {
      let html = '<html><body dir="rtl"><h1>تقرير منصة GROUPBOOST الشامل</h1>';
      html += `<p>إجمالي الحملات: ${campaigns.length}</p>`;
      html += '<ul>' + campaigns.map(c => `<li>${c.group_name} - ${c.status} ($${c.budget})</li>`).join('') + '</ul></body></html>';
      res.setHeader('Content-Type', 'text/html');
      res.setHeader('Content-Disposition', 'attachment; filename="groupboost_report.html"');
      return res.send(html);
    }

    res.status(400).json({ error: 'تنسيق التصدير غير مدعوم' });
  });

  // --- TELEGRAM WEBHOOK ENDPOINT ---
  app.post('/api/telegram/webhook', async (req, res) => {
    const secretToken = req.headers['x-telegram-bot-api-secret-token'];
    if (TELEGRAM_WEBHOOK_SECRET && secretToken !== TELEGRAM_WEBHOOK_SECRET) {
      return res.status(403).json({ error: 'Unauthorized Webhook Secret' });
    }
    res.json({ ok: true, reply: 'Webhook received successfully.' });
  });

  // --- STANDARD REST APIS ---
  app.post('/api/auth/register', (req, res) => {
    const { name, username, email, password, confirm_password, terms_accepted } = req.body;
    if (!name || !email || !password || password !== confirm_password || !terms_accepted) {
      return res.status(400).json({ error: 'بيانات التسجيل غير صالحة' });
    }
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) return res.status(400).json({ error: 'البريد مستخدم مسبقاً' });

    const passwordHash = bcrypt.hashSync(password, 10);
    const transaction = db.transaction(() => {
      const stmt = db.prepare('INSERT INTO users (name, username, email, role, password_hash) VALUES (?, ?, ?, ?, ?)');
      const info = stmt.run(name, username || email.split('@')[0], email, 'CUSTOMER', passwordHash);
      const userId = Number(info.lastInsertRowid);
      db.prepare('INSERT INTO wallets (customer_id, available_balance, total_deposits) VALUES (?, 100.0, 100.0)').run(userId);
      return userId;
    });

    const userId = transaction();
    const user = db.prepare('SELECT id, name, username, email, role, telegram_id, created_at FROM users WHERE id = ?').get(userId) as any;
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
    res.status(201).json({ success: true, user, token });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email_or_username, password } = req.body;
    const user = db.prepare('SELECT * FROM users WHERE email = ? OR username = ?').get(email_or_username, email_or_username) as any;
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'بيانات الدخول غير صحيحة' });
    }
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
    const { password_hash, ...userInfo } = user;
    res.json({ success: true, user: userInfo, token });
  });

  app.post('/api/auth/logout', (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try { db.prepare('INSERT INTO revoked_tokens (token) VALUES (?)').run(authHeader.split(' ')[1]); } catch (e) {}
    }
    res.json({ success: true, message: 'تم تسجيل الخروج بنجاح' });
  });

  app.get('/api/stats', verifyTokenAndRole(['SUPER_ADMIN', 'ADMIN']), (req, res) => {
    const totalUsers = (db.prepare('SELECT COUNT(*) as c FROM users').get() as any).c;
    const activeCustomers = (db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'CUSTOMER'").get() as any).c;
    const totalMarketers = (db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'MARKETER'").get() as any).c;
    const activeCampaigns = (db.prepare("SELECT COUNT(*) as c FROM campaigns WHERE status = 'Running'").get() as any).c;
    const completedCampaigns = (db.prepare("SELECT COUNT(*) as c FROM campaigns WHERE status = 'Completed'").get() as any).c;
    const totalSales = (db.prepare('SELECT SUM(budget) as total FROM campaigns').get() as any).total || 0;
    res.json({ totalUsers, activeCustomers, totalMarketers, activeCampaigns, completedCampaigns, totalSales, netProfit: totalSales * 0.35 });
  });

  app.get('/api/campaigns', verifyTokenAndRole(['SUPER_ADMIN', 'ADMIN', 'CUSTOMER', 'MARKETER']), (req: any, res) => {
    const customerId = req.query.customer_id ? Number(req.query.customer_id) : null;
    if (req.user.role === 'CUSTOMER' && customerId && customerId !== req.user.id) return res.status(403).json({ error: 'غير مصرح' });
    const campaigns = req.user.role === 'CUSTOMER' 
      ? db.prepare('SELECT * FROM campaigns WHERE customer_id = ?').all(req.user.id)
      : (customerId ? db.prepare('SELECT * FROM campaigns WHERE customer_id = ?').all(customerId) : db.prepare('SELECT * FROM campaigns').all());
    res.json(campaigns);
  });

  app.get('/api/packages', (req, res) => {
    const pkgs = db.prepare('SELECT * FROM packages').all();
    res.json(pkgs.map((p: any) => ({ ...p, features: JSON.parse(p.features || '[]') })));
  });

  app.get('/api/wallet/:customerId', verifyTokenAndRole(['SUPER_ADMIN', 'ADMIN', 'CUSTOMER']), (req: any, res) => {
    const customerId = Number(req.params.customerId);
    if (req.user.role === 'CUSTOMER' && customerId !== req.user.id) return res.status(403).json({ error: 'غير مصرح' });
    let wallet = db.prepare('SELECT * FROM wallets WHERE customer_id = ?').get(customerId);
    if (!wallet) {
      db.prepare('INSERT INTO wallets (customer_id, available_balance) VALUES (?, 100.0)').run(customerId);
      wallet = db.prepare('SELECT * FROM wallets WHERE customer_id = ?').get(customerId);
    }
    const transactions = db.prepare('SELECT * FROM wallet_transactions WHERE customer_id = ? ORDER BY id DESC').all(customerId);
    res.json({ wallet, transactions });
  });

  app.get('/api/marketer/:id', verifyTokenAndRole(['SUPER_ADMIN', 'ADMIN', 'MARKETER']), (req: any, res) => {
    const marketer = req.user.role === 'MARKETER' 
      ? db.prepare('SELECT * FROM marketers WHERE user_id = ?').get(req.user.id)
      : db.prepare('SELECT * FROM marketers LIMIT 1').get();
    const commissions = db.prepare('SELECT * FROM commissions WHERE marketer_id = ?').all((marketer as any).id);
    res.json({ marketer, commissions });
  });

  app.get('/api/support', verifyTokenAndRole(['SUPER_ADMIN', 'ADMIN', 'CUSTOMER']), (req: any, res) => {
    const tickets = req.user.role === 'CUSTOMER'
      ? db.prepare('SELECT * FROM support_tickets WHERE customer_id = ?').all(req.user.id)
      : db.prepare('SELECT * FROM support_tickets').all();
    res.json(tickets.map((t: any) => ({ ...t, messages: JSON.parse(t.messages || '[]') })));
  });

  app.get('/api/notifications/:userId', verifyTokenAndRole(['SUPER_ADMIN', 'ADMIN', 'CUSTOMER', 'MARKETER']), (req: any, res) => {
    const userId = Number(req.params.userId);
    if (req.user.role === 'CUSTOMER' && userId !== req.user.id) return res.status(403).json({ error: 'غير مصرح' });
    res.json(db.prepare('SELECT * FROM notifications WHERE user_id = ? OR user_id = 2 ORDER BY id DESC').all(userId));
  });

  app.post('/api/bot/chat', (req, res) => {
    res.json({ success: true, reply: 'أهلاً بك في محاكي بوت GROUPBOOST الرسمي.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => res.sendFile(path.resolve(distPath, 'index.html')));
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GROUPBOOST PAT Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
