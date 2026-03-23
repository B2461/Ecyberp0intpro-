import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { fileURLToPath } from 'url';
import { dirname } from 'path';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const dbPath = path.join(__dirname, "ecyberpoint.db");

console.log(`Initializing database at: ${dbPath}`);
const db = new Database(dbPath);
const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key";

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    role TEXT DEFAULT 'user',
    name TEXT,
    phone TEXT,
    address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    description TEXT,
    mrp REAL,
    discount REAL,
    stock INTEGER,
    image_url TEXT,
    category TEXT,
    is_digital INTEGER DEFAULT 0,
    sizes TEXT, -- JSON string
    colors TEXT, -- JSON string
    youtube_link TEXT,
    hidden INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    price REAL,
    description TEXT,
    icon TEXT,
    enabled INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    items TEXT, -- JSON string of items
    total REAL,
    status TEXT DEFAULT 'pending',
    payment_method TEXT,
    service_details TEXT, -- JSON string for government services
    shipping_address TEXT, -- JSON string for shipping address
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );

  CREATE TABLE IF NOT EXISTS social_links (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    platform TEXT NOT NULL,
    url TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS slides (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    youtube_url TEXT NOT NULL,
    thumbnail_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Migration: Add missing columns to products table if they don't exist
const tableInfo = db.prepare("PRAGMA table_info(products)").all() as any[];
const columns = tableInfo.map(c => c.name);

if (!columns.includes('is_digital')) {
  db.exec("ALTER TABLE products ADD COLUMN is_digital INTEGER DEFAULT 0");
}
if (!columns.includes('sizes')) {
  db.exec("ALTER TABLE products ADD COLUMN sizes TEXT");
}
if (!columns.includes('colors')) {
  db.exec("ALTER TABLE products ADD COLUMN colors TEXT");
}
if (!columns.includes('youtube_link')) {
  db.exec("ALTER TABLE products ADD COLUMN youtube_link TEXT");
}
if (!columns.includes('hidden')) {
  db.exec("ALTER TABLE products ADD COLUMN hidden INTEGER DEFAULT 0");
}

// Migration for orders table
const ordersInfo = db.prepare("PRAGMA table_info(orders)").all() as any[];
const ordersColumns = ordersInfo.map(c => c.name);
if (!ordersColumns.includes('shipping_address')) {
  db.exec("ALTER TABLE orders ADD COLUMN shipping_address TEXT");
}

// Migration for slides table
const slidesInfo = db.prepare("PRAGMA table_info(slides)").all() as any[];
const slidesColumns = slidesInfo.map(c => c.name);
if (!slidesColumns.includes('thumbnail_url')) {
  db.exec("ALTER TABLE slides ADD COLUMN thumbnail_url TEXT");
}

// Update existing slides with missing thumbnail_url
const existingSlides = db.prepare("SELECT id, youtube_url FROM slides WHERE thumbnail_url IS NULL OR thumbnail_url = ''").all() as any[];
const updateSlide = db.prepare("UPDATE slides SET thumbnail_url = ? WHERE id = ?");
const regExp = /^.*(?:(?:youtu\.be\/|v\/|vi\/|u\/\w\/|embed\/|shorts\/|live\/)|(?:(?:watch)?\?v(?:i)?=|\&v(?:i)?=))([^#\&\?]{11}).*/;

existingSlides.forEach(slide => {
  const match = slide.youtube_url.match(regExp);
  const videoId = match ? match[1] : null;
  if (videoId) {
    const thumb = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
    updateSlide.run(thumb, slide.id);
  }
});

// Seed/Force Update Admin
const adminEmail = "Shrimantprasad1@gmail.com";
const adminPassword = "993641";
const hashedPassword = bcrypt.hashSync(adminPassword, 10);

const existingAdmin = db.prepare("SELECT * FROM users WHERE email = ?").get(adminEmail) as any;

if (!existingAdmin) {
  // Create if not exists
  db.prepare("INSERT INTO users (email, password, role, name) VALUES (?, ?, 'admin', 'Admin')").run(adminEmail, hashedPassword);
  console.log("Admin account created.");
} else {
  // Force update password and role to ensure it works
  db.prepare("UPDATE users SET password = ?, role = 'admin' WHERE email = ?").run(hashedPassword, adminEmail);
  console.log("Admin account updated/verified.");
}

// Seed initial services if empty
const servicesCount = db.prepare("SELECT COUNT(*) as count FROM services").get() as { count: number };
if (servicesCount.count === 0) {
  const initialServices = [
    { name: "Aadhaar Card", price: 50, icon: "CreditCard" },
    { name: "PAN Card", price: 150, icon: "FileText" },
    { name: "Driving License", price: 500, icon: "Car" },
    { name: "Voter ID", price: 100, icon: "UserCheck" },
    { name: "Income Certificate", price: 80, icon: "IndianRupee" },
    { name: "Caste Certificate", price: 80, icon: "Users" },
    { name: "Residence Certificate", price: 80, icon: "Home" },
  ];
  const insertService = db.prepare("INSERT INTO services (name, price, icon) VALUES (?, ?, ?)");
  initialServices.forEach(s => insertService.run(s.name, s.price, s.icon));
}

// Seed initial products if empty
const productsCount = db.prepare("SELECT COUNT(*) as count FROM products").get() as { count: number };
if (productsCount.count === 0) {
  console.log("Database is empty. Seeding initial products...");
  const initialProducts = [
    { name: "iPhone 15 Pro Case", mrp: 999, discount: 20, stock: 50, category: "Cases", image_url: "https://picsum.photos/seed/case1/400/400" },
    { name: "Samsung S24 Ultra Glass", mrp: 499, discount: 10, stock: 100, category: "Screen Guard", image_url: "https://picsum.photos/seed/glass1/400/400" },
    { name: "Fast Charger 33W", mrp: 1299, discount: 15, stock: 30, category: "Chargers", image_url: "https://picsum.photos/seed/charger1/400/400" },
    { name: "Bluetooth Earbuds", mrp: 2499, discount: 30, stock: 20, category: "Audio", image_url: "https://picsum.photos/seed/audio1/400/400" },
  ];
  const insertProduct = db.prepare("INSERT INTO products (name, mrp, discount, stock, category, image_url) VALUES (?, ?, ?, ?, ?, ?)");
  initialProducts.forEach(p => insertProduct.run(p.name, p.mrp, p.discount, p.stock, p.category, p.image_url));
  console.log("Seeding completed.");
} else {
  console.log(`Database loaded with ${productsCount.count} products.`);
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // Auth Middleware
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ error: "Unauthorized" });

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.status(403).json({ error: "Invalid token" });
      req.user = user;
      next();
    });
  };

  const isAdmin = (req: any, res: any, next: any) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: "Admin access required" });
    next();
  };

  // --- API Routes ---

  // Auth
  app.post("/api/auth/register", (req, res) => {
    const { email, password, name, phone, address } = req.body;
    const normalizedEmail = email.toLowerCase();
    try {
      const hashedPassword = bcrypt.hashSync(password, 10);
      const result = db.prepare("INSERT INTO users (email, password, name, phone, address) VALUES (?, ?, ?, ?, ?)").run(normalizedEmail, hashedPassword, name, phone, address);
      res.json({ success: true, id: result.lastInsertRowid });
    } catch (e) {
      res.status(400).json({ error: "Email already exists" });
    }
  });

  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase();
    const user = db.prepare("SELECT * FROM users WHERE LOWER(email) = ?").get(normalizedEmail) as any;
    if (user && bcrypt.compareSync(password, user.password)) {
      const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET);
      res.json({ token, user: { id: user.id, email: user.email, role: user.role, name: user.name } });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  // Products
  app.get("/api/products", (req, res) => {
    const products = db.prepare("SELECT * FROM products WHERE hidden = 0").all();
    res.json(products);
  });

  app.get("/api/admin/products", authenticateToken, isAdmin, (req, res) => {
    const products = db.prepare("SELECT * FROM products").all();
    res.json(products);
  });

  app.post("/api/admin/products", authenticateToken, isAdmin, (req, res) => {
    const { name, description, mrp, discount, stock, image_url, category, is_digital, sizes, colors, youtube_link } = req.body;
    console.log(`Adding new product: ${name}`);
    try {
      const result = db.prepare(`
        INSERT INTO products (name, description, mrp, discount, stock, image_url, category, is_digital, sizes, colors, youtube_link) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(name, description, mrp, discount, stock, image_url, category, is_digital ? 1 : 0, JSON.stringify(sizes || []), JSON.stringify(colors || []), youtube_link);
      console.log(`Product added with ID: ${result.lastInsertRowid}`);
      res.json({ id: result.lastInsertRowid });
    } catch (error) {
      console.error("Error adding product:", error);
      res.status(500).json({ error: "Failed to add product" });
    }
  });

  app.patch("/api/admin/products/:id", authenticateToken, isAdmin, (req, res) => {
    const { name, description, mrp, discount, stock, image_url, category, is_digital, sizes, colors, youtube_link, hidden } = req.body;
    
    // Build dynamic update query
    const updates: string[] = [];
    const params: any[] = [];
    
    const fields = { name, description, mrp, discount, stock, image_url, category, is_digital, sizes, colors, youtube_link, hidden };
    Object.entries(fields).forEach(([key, value]) => {
      if (value !== undefined) {
        updates.push(`${key} = ?`);
        if (key === 'sizes' || key === 'colors') {
          params.push(JSON.stringify(value || []));
        } else if (key === 'is_digital' || key === 'hidden') {
          params.push(value ? 1 : 0);
        } else {
          params.push(value);
        }
      }
    });

    if (updates.length > 0) {
      params.push(req.params.id);
      db.prepare(`UPDATE products SET ${updates.join(', ')} WHERE id = ?`).run(...params);
    }
    
    res.json({ success: true });
  });

  app.delete("/api/admin/products/:id", authenticateToken, isAdmin, (req, res) => {
    db.prepare("DELETE FROM products WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Services
  app.get("/api/services", (req, res) => {
    const services = db.prepare("SELECT * FROM services WHERE enabled = 1").all();
    res.json(services);
  });

  app.post("/api/admin/services", authenticateToken, isAdmin, (req, res) => {
    const { name, price, description, icon } = req.body;
    const result = db.prepare("INSERT INTO services (name, price, description, icon) VALUES (?, ?, ?, ?)").run(name, price, description, icon);
    res.json({ id: result.lastInsertRowid });
  });

  app.patch("/api/admin/services/:id", authenticateToken, isAdmin, (req, res) => {
    const { name, price, description, icon, enabled } = req.body;
    const updates: string[] = [];
    const params: any[] = [];
    
    const fields = { name, price, description, icon, enabled };
    Object.entries(fields).forEach(([key, value]) => {
      if (value !== undefined) {
        updates.push(`${key} = ?`);
        params.push(key === 'enabled' ? (value ? 1 : 0) : value);
      }
    });

    if (updates.length > 0) {
      params.push(req.params.id);
      db.prepare(`UPDATE services SET ${updates.join(', ')} WHERE id = ?`).run(...params);
    }
    res.json({ success: true });
  });

  app.delete("/api/admin/services/:id", authenticateToken, isAdmin, (req, res) => {
    db.prepare("DELETE FROM services WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Orders
  app.post("/api/orders", authenticateToken, (req: any, res) => {
    const { items, total, payment_method, service_details, shipping_address } = req.body;
    
    try {
      db.transaction(() => {
        // Insert order
        const result = db.prepare("INSERT INTO orders (user_id, items, total, payment_method, service_details, shipping_address) VALUES (?, ?, ?, ?, ?, ?)").run(
          req.user.id, 
          JSON.stringify(items), 
          total, 
          payment_method, 
          JSON.stringify(service_details || {}),
          JSON.stringify(shipping_address || {})
        );
        
        // Decrease stock for each item
        const updateStock = db.prepare("UPDATE products SET stock = stock - ? WHERE id = ?");
        items.forEach((item: any) => {
          if (item.id) { // Only for products, not services
            updateStock.run(item.quantity, item.id);
          }
        });
        
        res.json({ id: result.lastInsertRowid });
      })();
    } catch (e) {
      console.error("Order error:", e);
      res.status(500).json({ error: "Failed to place order" });
    }
  });

  app.get("/api/orders/my", authenticateToken, (req: any, res) => {
    const orders = db.prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC").all(req.user.id);
    res.json(orders);
  });

  // Admin Stats
  app.get("/api/admin/stats", authenticateToken, isAdmin, (req, res) => {
    const totalOrders = db.prepare("SELECT COUNT(*) as count FROM orders").get() as any;
    const todayOrders = db.prepare("SELECT COUNT(*) as count FROM orders WHERE date(created_at) = date('now')").get() as any;
    const totalUsers = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'user'").get() as any;
    const revenue = db.prepare("SELECT SUM(total) as total FROM orders").get() as any;
    const pendingOrders = db.prepare("SELECT COUNT(*) as count FROM orders WHERE status = 'pending'").get() as any;
    const completedOrders = db.prepare("SELECT COUNT(*) as count FROM orders WHERE status = 'completed'").get() as any;

    res.json({
      totalOrders: totalOrders.count,
      todayOrders: todayOrders.count,
      totalUsers: totalUsers.count,
      revenue: revenue.total || 0,
      pendingOrders: pendingOrders.count,
      completedOrders: completedOrders.count
    });
  });

  app.get("/api/admin/orders", authenticateToken, isAdmin, (req, res) => {
    const orders = db.prepare(`
      SELECT orders.*, users.name as user_name, users.email as user_email, users.phone as user_phone 
      FROM orders 
      JOIN users ON orders.user_id = users.id 
      ORDER BY orders.created_at DESC
    `).all();
    res.json(orders);
  });

  app.patch("/api/admin/orders/:id", authenticateToken, isAdmin, (req, res) => {
    const { status } = req.body;
    db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/admin/orders/:id", authenticateToken, isAdmin, (req, res) => {
    db.prepare("DELETE FROM orders WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Settings - Social Links
  app.get("/api/social-links", (req, res) => {
    const links = db.prepare("SELECT * FROM social_links").all();
    res.json(links);
  });

  app.post("/api/admin/social-links", authenticateToken, isAdmin, (req, res) => {
    const { platform, url } = req.body;
    const result = db.prepare("INSERT INTO social_links (platform, url) VALUES (?, ?)").run(platform, url);
    res.json({ id: result.lastInsertRowid });
  });

  app.delete("/api/admin/social-links/:id", authenticateToken, isAdmin, (req, res) => {
    db.prepare("DELETE FROM social_links WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Settings - Slides
  app.get("/api/slides", (req, res) => {
    const slides = db.prepare("SELECT * FROM slides").all();
    res.json(slides);
  });

  app.post("/api/admin/slides", authenticateToken, isAdmin, (req, res) => {
    const { title, description, youtube_url, thumbnail_url: custom_thumbnail } = req.body;
    // Robust youtube ID extractor
    let thumbnail_url = custom_thumbnail || '';
    if (!thumbnail_url && youtube_url) {
      const regExp = /^.*(?:(?:youtu\.be\/|v\/|vi\/|u\/\w\/|embed\/|shorts\/|live\/)|(?:(?:watch)?\?v(?:i)?=|\&v(?:i)?=))([^#\&\?]{11}).*/;
      const match = youtube_url.match(regExp);
      const videoId = match ? match[1] : null;
      if (videoId) {
        thumbnail_url = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
      }
    }
    const result = db.prepare("INSERT INTO slides (title, description, youtube_url, thumbnail_url) VALUES (?, ?, ?, ?)").run(title, description, youtube_url, thumbnail_url);
    res.json({ id: result.lastInsertRowid });
  });

  app.patch("/api/admin/slides/:id", authenticateToken, isAdmin, (req, res) => {
    const { title, description, youtube_url, thumbnail_url } = req.body;
    const updates: string[] = [];
    const params: any[] = [];

    if (title !== undefined) { updates.push("title = ?"); params.push(title); }
    if (description !== undefined) { updates.push("description = ?"); params.push(description); }
    if (youtube_url !== undefined) { updates.push("youtube_url = ?"); params.push(youtube_url); }
    if (thumbnail_url !== undefined) { updates.push("thumbnail_url = ?"); params.push(thumbnail_url); }

    if (updates.length > 0) {
      params.push(req.params.id);
      db.prepare(`UPDATE slides SET ${updates.join(', ')} WHERE id = ?`).run(...params);
    }
    res.json({ success: true });
  });

  app.delete("/api/admin/slides/:id", authenticateToken, isAdmin, (req, res) => {
    db.prepare("DELETE FROM slides WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });


  // Vite setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
