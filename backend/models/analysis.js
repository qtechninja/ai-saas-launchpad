function deserialize(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    idea: row.idea,
    result: JSON.parse(row.result),
    tokensUsed: row.tokens_used,
    createdAt: row.created_at,
  };
}

function getById(db, id) {
  return deserialize(db.prepare('SELECT * FROM analyses WHERE id = ?').get(id));
}

function getAllByUser(db, userId, { limit = 10, offset = 0 } = {}) {
  const rows = db.prepare(`
    SELECT * FROM analyses WHERE user_id = ?
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
  `).all(userId, limit, offset);
  return rows.map(deserialize);
}

function countByUser(db, userId) {
  return db.prepare('SELECT COUNT(*) as count FROM analyses WHERE user_id = ?').get(userId).count;
}

function create(db, { id, userId, idea, result, tokensUsed }) {
  db.prepare(`
    INSERT INTO analyses (id, user_id, idea, result, tokens_used)
    VALUES (?, ?, ?, ?, ?)
  `).run(id, userId, idea, JSON.stringify(result), tokensUsed || 0);
  return getById(db, id);
}

function remove(db, id) {
  db.prepare('DELETE FROM analyses WHERE id = ?').run(id);
}

module.exports = { getById, getAllByUser, countByUser, create, remove };
