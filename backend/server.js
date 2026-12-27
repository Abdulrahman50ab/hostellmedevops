const express = require("express");
const { Pool } = require("pg");

const app = express();
const port = Number(process.env.PORT || 5000);
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function waitForDatabase() {
  for (let attempt = 1; attempt <= 20; attempt += 1) {
    try {
      await pool.query("SELECT 1");
      return;
    } catch (error) {
      if (attempt === 20) throw error;
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
}

async function prepareDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS hostels (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      area TEXT NOT NULL,
      university TEXT NOT NULL,
      gender_policy TEXT NOT NULL,
      monthly_rent INTEGER NOT NULL,
      verified BOOLEAN NOT NULL DEFAULT TRUE
    )
  `);

  const existing = await pool.query("SELECT COUNT(*)::int AS count FROM hostels");
  if (existing.rows[0].count === 0) {
    await pool.query(
      `INSERT INTO hostels (name, area, university, gender_policy, monthly_rent, verified)
       VALUES
       ($1, $2, $3, $4, $5, TRUE),
       ($6, $7, $8, $9, $10, TRUE),
       ($11, $12, $13, $14, $15, TRUE)`,
      [
        "Riphah Girls Hostel",
        "Raiwind Road",
        "Riphah International University",
        "Female only",
        18000,
        "Johar Town Student Residence",
        "Johar Town",
        "University of Lahore",
        "Male only",
        15000,
        "Canal Road Scholars Hostel",
        "Canal Road",
        "COMSATS University",
        "Male only",
        16000,
      ]
    );
  }
}

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", service: "hostellme-backend", database: "connected" });
  } catch (error) {
    res.status(503).json({ status: "error", service: "hostellme-backend", database: "unavailable" });
  }
});

app.get("/api/hostels", async (_req, res) => {
  const result = await pool.query(
    `SELECT id, name, area, university, gender_policy, monthly_rent, verified
     FROM hostels
     WHERE verified = TRUE
     ORDER BY id`
  );
  res.json(result.rows);
});

waitForDatabase()
  .then(prepareDatabase)
  .then(() => {
    app.listen(port, () => {
      console.log(`hostellme-backend listening on ${port}`);
    });
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
