const express = require('express');
const authMiddleware = require('../middleware/auth');
const analysisModel = require('../models/analysis');

const router = express.Router();

router.get('/', authMiddleware, (req, res) => {
  try {
    const db = req.app.locals.db;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(20, Math.max(1, parseInt(req.query.limit) || 10));
    const offset = (page - 1) * limit;

    const total = analysisModel.countByUser(db, req.user.id);
    const items = analysisModel.getAllByUser(db, req.user.id, { limit, offset });

    res.json({
      data: {
        items,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      }
    });
  } catch (err) {
    console.error('Analyses list error:', err);
    res.status(500).json({ error: 'Failed to fetch analyses' });
  }
});

router.get('/:id', authMiddleware, (req, res) => {
  try {
    const db = req.app.locals.db;
    const analysis = analysisModel.getById(db, req.params.id);

    if (!analysis) {
      return res.status(404).json({ error: 'Analysis not found' });
    }
    if (analysis.userId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ data: analysis });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch analysis' });
  }
});

router.delete('/:id', authMiddleware, (req, res) => {
  try {
    const db = req.app.locals.db;
    const analysis = analysisModel.getById(db, req.params.id);

    if (!analysis) {
      return res.status(404).json({ error: 'Analysis not found' });
    }
    if (analysis.userId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    analysisModel.remove(db, req.params.id);
    res.json({ data: { success: true } });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete analysis' });
  }
});

module.exports = router;
