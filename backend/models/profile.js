function deserialize(row) {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    plan: row.plan,
    creditsUsed: row.credits_used,
    stripeCustomerId: row.stripe_customer_id,
    createdAt: row.created_at,
  };
}

function getById(db, id) {
  return deserialize(db.prepare('SELECT * FROM profiles WHERE id = ?').get(id));
}

function getByEmail(db, email) {
  return db.prepare('SELECT * FROM profiles WHERE email = ?').get(email);
}

function create(db, { id, email, passwordHash, name }) {
  db.prepare(`
    INSERT INTO profiles (id, email, password_hash, name)
    VALUES (?, ?, ?, ?)
  `).run(id, email, passwordHash, name || null);
  return getById(db, id);
}

function update(db, id, fields) {
  const allowed = ['name', 'email', 'plan', 'credits_used', 'stripe_customer_id'];
  const updates = Object.entries(fields)
    .filter(([k]) => allowed.includes(k))
    .map(([k]) => `${k} = ?`);

  if (updates.length === 0) return getById(db, id);

  const values = Object.entries(fields)
    .filter(([k]) => allowed.includes(k))
    .map(([, v]) => v);

  db.prepare(`UPDATE profiles SET ${updates.join(', ')} WHERE id = ?`).run(...values, id);
  return getById(db, id);
}

function updatePassword(db, id, passwordHash) {
  db.prepare('UPDATE profiles SET password_hash = ? WHERE id = ?').run(passwordHash, id);
}

function remove(db, id) {
  db.prepare('DELETE FROM profiles WHERE id = ?').run(id);
}

function incrementCredits(db, id) {
  db.prepare('UPDATE profiles SET credits_used = credits_used + 1 WHERE id = ?').run(id);
}

module.exports = { getById, getByEmail, create, update, updatePassword, remove, incrementCredits };
