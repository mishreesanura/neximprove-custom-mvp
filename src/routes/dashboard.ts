import express from "express";
import jwt from "jsonwebtoken";
import { getDb } from "../db/index.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";

// Middleware to verify JWT
const authenticate = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Unauthorized" });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
};

router.get("/profile", authenticate, async (req: any, res) => {
  try {
    const db = getDb();
    const user = await db.get('SELECT id, name, email, gstin, role, "userType", created_at FROM users WHERE id = $1', req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/data", authenticate, (req: any, res) => {
  // Dummy data for Customs Broker Dashboard
  res.json({
    pendingDeclarations: 3,
    activeShipments: 4,
    openAlerts: 2,
    clearanceVolume: [
      { day: "Mon", volume: 12 },
      { day: "Tue", volume: 19 },
      { day: "Wed", volume: 15 },
      { day: "Thu", volume: 22 },
      { day: "Fri", volume: 29 },
      { day: "Sat", volume: 10 },
      { day: "Sun", volume: 8 },
    ],
    recentActivity: [
      { id: "S001", status: "In transit", date: "3/6/2026" },
      { id: "S002", status: "Delivered", date: "3/7/2026" },
      { id: "S003", status: "In transit", date: "3/7/2026" },
    ],
    customers: [
      { name: "Bella Deviant", email: "bella@gmail.com", shipments: 835, value: "$37,421", color: "from-green-400 to-blue-500" },
      { name: "Danny mia", email: "dmia@gmail.com", shipments: 763, value: "$28,965", color: "from-orange-400 to-red-500" },
      { name: "Danyal carga", email: "carga11@gmail.com", shipments: 709, value: "$21,247", color: "from-yellow-400 to-teal-500" },
    ],
    notifications: [
      { id: 1, message: "Action required on shipment S001", date: "3/8/2026" },
      { id: 2, message: "Customs clearance pending for S003", date: "3/7/2026" },
    ],
  });
});

router.get("/admin/users", authenticate, async (req: any, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden" });
  }

  try {
    const db = getDb();
    const users = await db.all('SELECT id, name, email, gstin, role, "userType", created_at FROM users');
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/admin/users/:id", authenticate, async (req: any, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden" });
  }

  const { id } = req.params;
  const { name, email, gstin, userType } = req.body;

  try {
    const db = getDb();
    await db.run(
      'UPDATE users SET name = $1, email = $2, gstin = $3, "userType" = $4 WHERE id = $5',
      [name, email, gstin, userType, id]
    );
    res.json({ message: "User updated successfully" });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/admin/users/:id", authenticate, async (req: any, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden" });
  }

  const { id } = req.params;

  try {
    const db = getDb();
    await db.run('DELETE FROM users WHERE id = $1', [id]);
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
