import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

async function tick() {
  const client = await pool.connect();
  try {
    const expired = await client.query(
      `UPDATE subscriptions
       SET plan = 'basic', status = 'expired'
       WHERE plan = 'premium' AND period_ends_at IS NOT NULL AND period_ends_at < NOW()
       RETURNING owner_id`
    );
    for (const row of expired.rows) {
      await client.query("UPDATE properties SET featured_until = NULL WHERE owner_id = $1", [row.owner_id]);
      await client.query(
        "INSERT INTO notifications (user_id, channel, event, body) VALUES ($1, 'push', 'subscription', 'Premium ended. The plan returned to Basic.')",
        [row.owner_id]
      );
    }
    const reminders = await client.query(
      `SELECT owner_id FROM subscriptions
       WHERE plan = 'premium' AND period_ends_at BETWEEN NOW() AND NOW() + INTERVAL '7 days'`
    );
    for (const row of reminders.rows) {
      await client.query(
        `INSERT INTO notifications (user_id, channel, event, body)
         SELECT $1, 'sms', 'subscription', 'Premium expires within 7 days.'
         WHERE NOT EXISTS (
           SELECT 1 FROM notifications
           WHERE user_id = $1 AND event = 'subscription' AND created_at > NOW() - INTERVAL '1 day'
         )`,
        [row.owner_id]
      );
    }
    console.log(`worker tick: expired ${expired.rowCount}, reminders ${reminders.rowCount}`);
  } finally {
    client.release();
  }
}

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is required");
    process.exit(1);
  }
  for (;;) {
    try {
      await tick();
    } catch (error) {
      console.error(error);
    }
    await new Promise((resolve) => setTimeout(resolve, 60_000));
  }
}

main();
