import { Pool } from "pg";
import bcrypt from "bcryptjs";
import { AMENITIES, UNIVERSITIES } from "./constants";

const globalForDb = globalThis as unknown as { hostellmePool?: Pool; hostellmeReady?: Promise<void> };

export const pool =
  globalForDb.hostellmePool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
  });

if (!globalForDb.hostellmePool) globalForDb.hostellmePool = pool;

async function migrate() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      role TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT,
      email TEXT UNIQUE,
      password_hash TEXT,
      cnic TEXT,
      status TEXT NOT NULL DEFAULT 'active',
      mfa_code TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id),
      expires_at TIMESTAMPTZ NOT NULL
    );
    CREATE TABLE IF NOT EXISTS otp_challenges (
      id SERIAL PRIMARY KEY,
      phone TEXT NOT NULL,
      code TEXT NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL,
      consumed BOOLEAN NOT NULL DEFAULT FALSE
    );
    CREATE TABLE IF NOT EXISTS universities (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      area TEXT NOT NULL,
      lat DOUBLE PRECISION NOT NULL,
      lng DOUBLE PRECISION NOT NULL
    );
    CREATE TABLE IF NOT EXISTS amenities (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL UNIQUE
    );
    CREATE TABLE IF NOT EXISTS properties (
      id SERIAL PRIMARY KEY,
      owner_id INTEGER NOT NULL REFERENCES users(id),
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      gender_policy TEXT NOT NULL,
      area TEXT NOT NULL,
      address TEXT NOT NULL,
      university_id INTEGER REFERENCES universities(id),
      lat DOUBLE PRECISION NOT NULL,
      lng DOUBLE PRECISION NOT NULL,
      rent INTEGER NOT NULL,
      electricity_mode TEXT NOT NULL,
      electricity_amount INTEGER NOT NULL,
      meal_charge INTEGER NOT NULL,
      deposit INTEGER NOT NULL,
      female_warden BOOLEAN NOT NULL DEFAULT FALSE,
      verification_status TEXT NOT NULL DEFAULT 'draft',
      featured_until TIMESTAMPTZ,
      delisted BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS property_amenities (
      property_id INTEGER NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      amenity_id INTEGER NOT NULL REFERENCES amenities(id),
      PRIMARY KEY (property_id, amenity_id)
    );
    CREATE TABLE IF NOT EXISTS rooms (
      id SERIAL PRIMARY KEY,
      property_id INTEGER NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      room_type TEXT NOT NULL,
      capacity INTEGER NOT NULL,
      occupied INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS owner_documents (
      id SERIAL PRIMARY KEY,
      owner_id INTEGER NOT NULL REFERENCES users(id),
      doc_type TEXT NOT NULL,
      file_name TEXT NOT NULL,
      extracted_text TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS saved_listings (
      student_id INTEGER NOT NULL REFERENCES users(id),
      property_id INTEGER NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      PRIMARY KEY (student_id, property_id)
    );
    CREATE TABLE IF NOT EXISTS inquiries (
      id SERIAL PRIMARY KEY,
      student_id INTEGER NOT NULL REFERENCES users(id),
      property_id INTEGER NOT NULL REFERENCES properties(id),
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS conversations (
      id SERIAL PRIMARY KEY,
      student_id INTEGER NOT NULL REFERENCES users(id),
      owner_id INTEGER NOT NULL REFERENCES users(id),
      property_id INTEGER NOT NULL REFERENCES properties(id)
    );
    CREATE TABLE IF NOT EXISTS messages (
      id SERIAL PRIMARY KEY,
      conversation_id INTEGER NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
      sender_id INTEGER NOT NULL REFERENCES users(id),
      body TEXT NOT NULL,
      sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS stays (
      id SERIAL PRIMARY KEY,
      student_id INTEGER NOT NULL REFERENCES users(id),
      property_id INTEGER NOT NULL REFERENCES properties(id),
      inquiry_id INTEGER REFERENCES inquiries(id),
      verified_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS reviews (
      id SERIAL PRIMARY KEY,
      stay_id INTEGER NOT NULL REFERENCES stays(id),
      cleanliness INTEGER NOT NULL,
      food INTEGER NOT NULL,
      security INTEGER NOT NULL,
      management INTEGER NOT NULL,
      comment TEXT NOT NULL,
      owner_reply TEXT,
      moderation_status TEXT NOT NULL DEFAULT 'published'
    );
    CREATE TABLE IF NOT EXISTS listing_reports (
      id SERIAL PRIMARY KEY,
      property_id INTEGER NOT NULL REFERENCES properties(id),
      reporter_id INTEGER NOT NULL REFERENCES users(id),
      reason TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open'
    );
    CREATE TABLE IF NOT EXISTS audits (
      id SERIAL PRIMARY KEY,
      property_id INTEGER NOT NULL REFERENCES properties(id),
      auditor_id INTEGER REFERENCES users(id),
      status TEXT NOT NULL DEFAULT 'assigned',
      checkin_lat DOUBLE PRECISION,
      checkin_lng DOUBLE PRECISION,
      checkin_at TIMESTAMPTZ,
      owner_signature TEXT,
      compliance_score INTEGER,
      safety_violation BOOLEAN NOT NULL DEFAULT FALSE,
      decision TEXT,
      decision_reason TEXT,
      decided_at TIMESTAMPTZ
    );
    CREATE TABLE IF NOT EXISTS audit_items (
      id SERIAL PRIMARY KEY,
      audit_id INTEGER NOT NULL REFERENCES audits(id),
      item_no INTEGER NOT NULL,
      label TEXT NOT NULL,
      result TEXT NOT NULL DEFAULT 'pending',
      note TEXT
    );
    CREATE TABLE IF NOT EXISTS audit_photos (
      id SERIAL PRIMARY KEY,
      audit_id INTEGER NOT NULL REFERENCES audits(id),
      file_name TEXT NOT NULL,
      lat DOUBLE PRECISION NOT NULL,
      lng DOUBLE PRECISION NOT NULL,
      distance_m INTEGER NOT NULL,
      captured_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS badges (
      id SERIAL PRIMARY KEY,
      property_id INTEGER NOT NULL REFERENCES properties(id),
      audit_id INTEGER NOT NULL REFERENCES audits(id),
      issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      expires_at TIMESTAMPTZ NOT NULL
    );
    CREATE TABLE IF NOT EXISTS subscriptions (
      id SERIAL PRIMARY KEY,
      owner_id INTEGER NOT NULL UNIQUE REFERENCES users(id),
      plan TEXT NOT NULL DEFAULT 'basic',
      status TEXT NOT NULL DEFAULT 'active',
      trial_ends_at TIMESTAMPTZ,
      period_ends_at TIMESTAMPTZ
    );
    CREATE TABLE IF NOT EXISTS payments (
      id SERIAL PRIMARY KEY,
      subscription_id INTEGER NOT NULL REFERENCES subscriptions(id),
      provider TEXT NOT NULL,
      amount INTEGER NOT NULL,
      status TEXT NOT NULL,
      receipt_no TEXT NOT NULL,
      paid_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS tenants (
      id SERIAL PRIMARY KEY,
      property_id INTEGER NOT NULL REFERENCES properties(id),
      student_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      amount_due INTEGER NOT NULL,
      amount_paid INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS notifications (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id),
      channel TEXT NOT NULL,
      event TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS activity_logs (
      id SERIAL PRIMARY KEY,
      actor_id INTEGER REFERENCES users(id),
      action TEXT NOT NULL,
      detail TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS housing_demand (
      id SERIAL PRIMARY KEY,
      university_id INTEGER NOT NULL REFERENCES universities(id),
      demand_count INTEGER NOT NULL,
      notes TEXT NOT NULL,
      created_by INTEGER NOT NULL REFERENCES users(id)
    );
    CREATE TABLE IF NOT EXISTS safety_reports (
      id SERIAL PRIMARY KEY,
      university_id INTEGER NOT NULL REFERENCES universities(id),
      property_id INTEGER REFERENCES properties(id),
      score INTEGER NOT NULL,
      note TEXT NOT NULL,
      created_by INTEGER NOT NULL REFERENCES users(id)
    );
  `);
}

async function seed() {
  const count = await pool.query("SELECT COUNT(*)::int AS count FROM users");
  if (count.rows[0].count > 0) return;

  const password = await bcrypt.hash("HostellMe@123", 10);
  const users = await pool.query(
    `INSERT INTO users (role, name, phone, email, password_hash, cnic, mfa_code) VALUES
      ('student', 'Ayesha Khan', '03001234567', 'ayesha@hostellme.local', $1, NULL, NULL),
      ('owner', 'Imran Hostel Owner', '03007654321', 'owner@hostellme.local', $1, '35202-1234567-1', NULL),
      ('auditor', 'Field Auditor', '03001112223', 'auditor@hostellme.local', $1, NULL, NULL),
      ('admin', 'Super Admin', '03009998887', 'admin@hostellme.local', $1, NULL, '123456'),
      ('liaison', 'Campus Liaison', '03004445556', 'liaison@hostellme.local', $1, NULL, NULL)
     RETURNING id, role`,
    [password]
  );
  const ownerId = users.rows.find((row) => row.role === "owner").id;
  const studentId = users.rows.find((row) => row.role === "student").id;
  const liaisonId = users.rows.find((row) => row.role === "liaison").id;

  for (const university of UNIVERSITIES) {
    await pool.query(
      "INSERT INTO universities (name, area, lat, lng) VALUES ($1, $2, $3, $4)",
      [university.name, university.area, university.lat, university.lng]
    );
  }
  for (const amenity of AMENITIES) {
    await pool.query("INSERT INTO amenities (name) VALUES ($1)", [amenity]);
  }

  const uni = await pool.query("SELECT id, name FROM universities");
  const amenityRows = await pool.query("SELECT id FROM amenities ORDER BY id");
  const listings = [
    ["Riphah Girls Hostel", "hostel", "Female only", "Raiwind Road", uni.rows[0].id, 31.421, 74.236, 18000, true],
    ["Johar Town Student Residence", "hostel", "Male only", "Johar Town", uni.rows[2].id, 31.462, 74.301, 15000, false],
    ["Canal Road Scholars Hostel", "room", "Male only", "Canal Road", uni.rows[3].id, 31.405, 74.245, 16000, false],
    ["UMT Girls Residence", "flat", "Female only", "Johar Town", uni.rows[2].id, 31.455, 74.298, 20000, true],
  ] as const;

  for (const listing of listings) {
    const inserted = await pool.query(
      `INSERT INTO properties (
        owner_id, category, title, description, gender_policy, area, address, university_id,
        lat, lng, rent, electricity_mode, electricity_amount, meal_charge, deposit,
        female_warden, verification_status, featured_until
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'flat',1500,4000,10000,$12,'verified', NOW() + INTERVAL '30 days')
      RETURNING id`,
      [
        ownerId,
        listing[1],
        listing[0],
        "Verified student accommodation near campus with itemized monthly charges.",
        listing[2],
        listing[3],
        `${listing[3]}, Lahore`,
        listing[4],
        listing[5],
        listing[6],
        listing[7],
        listing[8],
      ]
    );
    const propertyId = inserted.rows[0].id;
    await pool.query("INSERT INTO rooms (property_id, room_type, capacity, occupied) VALUES ($1, 'double', 4, 1)", [propertyId]);
    for (const amenity of amenityRows.rows.slice(0, 8)) {
      await pool.query("INSERT INTO property_amenities (property_id, amenity_id) VALUES ($1, $2)", [propertyId, amenity.id]);
    }
    const auditor = users.rows.find((row) => row.role === "auditor");
    const audit = await pool.query(
      `INSERT INTO audits (property_id, auditor_id, status, compliance_score, safety_violation, decision, decided_at)
       VALUES ($1, $2, 'closed', 96, FALSE, 'approved', NOW()) RETURNING id`,
      [propertyId, auditor.id]
    );
    await pool.query(
      "INSERT INTO badges (property_id, audit_id, expires_at) VALUES ($1, $2, NOW() + INTERVAL '180 days')",
      [propertyId, audit.rows[0].id]
    );
  }

  await pool.query(
    `INSERT INTO properties (
      owner_id, category, title, description, gender_policy, area, address, university_id,
      lat, lng, rent, electricity_mode, electricity_amount, meal_charge, deposit, female_warden, verification_status
    ) VALUES ($1, 'hostel', 'Pending Canal Hostel', 'Waiting for on-site verification.', 'Male only', 'Canal Road', 'Canal Road, Lahore', $2, 31.41, 74.25, 14000, 'per_unit', 35, 3500, 8000, FALSE, 'pending')`,
    [ownerId, uni.rows[1].id]
  );

  await pool.query(
    "INSERT INTO subscriptions (owner_id, plan, status, trial_ends_at, period_ends_at) VALUES ($1, 'premium', 'active', NOW() + INTERVAL '90 days', NOW() + INTERVAL '90 days')",
    [ownerId]
  );
  await pool.query(
    "INSERT INTO stays (student_id, property_id) VALUES ($1, 1)",
    [studentId]
  );
  await pool.query(
    "INSERT INTO tenants (property_id, student_name, phone, amount_due, amount_paid) VALUES (1, 'Ayesha Khan', '03001234567', 23500, 10000)"
  );
  await pool.query(
    "INSERT INTO housing_demand (university_id, demand_count, notes, created_by) VALUES ($1, 42, 'January intake demand near Raiwind Road.', $2)",
    [uni.rows[0].id, liaisonId]
  );
  await pool.query(
    "INSERT INTO safety_reports (university_id, property_id, score, note, created_by) VALUES ($1, 1, 90, 'Female warden present during liaison visit.', $2)",
    [uni.rows[0].id, liaisonId]
  );
  await pool.query(
    "INSERT INTO notifications (user_id, channel, event, body) VALUES ($1, 'push', 'booking', 'Your saved hostel list is ready.')",
    [studentId]
  );
}

export async function ready() {
  if (!globalForDb.hostellmeReady) {
    globalForDb.hostellmeReady = (async () => {
      const client = await pool.connect();
      try {
        await client.query("SELECT pg_advisory_lock(424242)");
        await migrate();
        await seed();
      } finally {
        await client.query("SELECT pg_advisory_unlock(424242)");
        client.release();
      }
    })().catch((error) => {
      globalForDb.hostellmeReady = undefined;
      throw error;
    });
  }
  await globalForDb.hostellmeReady;
}

export async function query<T = Record<string, unknown>>(text: string, params: unknown[] = []) {
  await ready();
  return pool.query(text, params) as unknown as Promise<{ rows: T[]; rowCount: number | null }>;
}
