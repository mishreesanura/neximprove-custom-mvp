import { Pool } from "pg";
import * as bcrypt from 'bcrypt';
import dotenv from "dotenv";

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

export async function initDb() {
  const client = await pool.connect();
  try {
    // Ensuring the table exists
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password TEXT NOT NULL,
        gstin VARCHAR(255),
        role VARCHAR(50) DEFAULT 'user',
        "userType" VARCHAR(50) DEFAULT 'importer',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Seed admin user if not exists
    const adminRes = await client.query('SELECT * FROM users WHERE email = $1', ["admin@neximprove.com"]);
    if (adminRes.rows.length === 0) {
      const hashedPassword = await bcrypt.hash("admin123", 10);
      await client.query(`
        INSERT INTO users (name, email, password, role, "userType") 
        VALUES ($1, $2, $3, $4, $5)
      `, ["Admin", "admin@neximprove.com", hashedPassword, "admin", "broker"]);
      console.log("Admin user seeded.");
    }
  } catch (error) {
    console.error("Database initialization failed:", error);
    throw error;
  } finally {
    client.release();
  }
}

export function getDb() {
  return {
    get: async (query: string, ...params: any[]) => {
      try {
        const res = await pool.query(query, params);
        return res.rows[0] || null;
      } catch (e) {
        console.error("DB GET Error:", e);
        throw e;
      }
    },
    run: async (query: string, params: any[] = []) => {
      try {
        const res = await pool.query(query, params);
        // Postgres returns last inserted id implicitly through RETURNING
        if (res.rows.length > 0 && res.rows[0].id) {
          return { lastID: res.rows[0].id, changes: res.rowCount };
        }
        return { lastID: null, changes: res.rowCount };
      } catch (e) {
        console.error("DB RUN Error:", e);
        throw e;
      }
    },
    all: async (query: string, ...params: any[]) => {
      try {
        const res = await pool.query(query, params);
        return res.rows;
      } catch (e) {
        console.error("DB ALL Error:", e);
        throw e;
      }
    }
  };
}
