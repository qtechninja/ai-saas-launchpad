function deserialize(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    stripeSubId: row.stripe_sub_id,
    status: row.status,
    currentPeriodEnd: row.current_period_end,
    updatedAt: row.updated_at,
  };
}

function getByUserId(db, userId) {
  return deserialize(db.prepare('SELECT * FROM subscriptions WHERE user_id = ?').get(userId));
}

function getByStripeSubId(db, stripeSubId) {
  return deserialize(db.prepare('SELECT * FROM subscriptions WHERE stripe_sub_id = ?').get(stripeSubId));
}

function upsert(db, { id, userId, stripeSubId, status, currentPeriodEnd }) {
  const existing = db.prepare('SELECT id FROM subscriptions WHERE user_id = ?').get(userId);
  if (existing) {
    db.prepare(`
      UPDATE subscriptions
      SET stripe_sub_id = ?, status = ?, current_period_end = ?, updated_at = datetime('now')
      WHERE user_id = ?
    `).run(stripeSubId, status, currentPeriodEnd, userId);
  } else {
    db.prepare(`
      INSERT INTO subscriptions (id, user_id, stripe_sub_id, status, current_period_end)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, userId, stripeSubId, status, currentPeriodEnd);
  }
  return getByUserId(db, userId);
}

function remove(db, userId) {
  db.prepare('DELETE FROM subscriptions WHERE user_id = ?').run(userId);
}

module.exports = { getByUserId, getByStripeSubId, upsert, remove };
