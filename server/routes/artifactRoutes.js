const express = require('express');
const { Artifact, CATEGORIES } = require('../models/Artifact');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { title: regex },
        { description: regex },
        { location: regex },
        { yearLabel: regex },
      ];
    }

    const docs = await Artifact.find(filter).sort({ createdAt: -1, artifactId: 1 });
    return res.json({ artifacts: docs.map((d) => d.toJSON()) });
  } catch (err) {
    console.error('Fetch artifacts error:', err);
    return res.status(500).json({ error: 'Failed to fetch artifacts.' });
  }
});

router.post('/', requireAdmin, async (req, res) => {
  try {
    const { title, category, year, yearLabel, location, imageUrl, description, id, isFavorite } =
      req.body || {};

    if (!title || !title.trim() || !imageUrl || !imageUrl.trim() || !description || !description.trim()) {
      return res.status(400).json({ error: 'Title, imageUrl, and description are required.' });
    }

    if (!CATEGORIES.includes(category)) {
      return res.status(400).json({ error: 'Invalid artifact category.' });
    }

    const parsedYear = Number.isFinite(Number(year)) ? Number(year) : new Date().getFullYear();
    const doc = await Artifact.create({
      artifactId: Number(id) || Date.now(),
      title: title.trim(),
      category,
      year: parsedYear,
      yearLabel: (yearLabel || '').trim(),
      location: (location || '').trim(),
      imageUrl: imageUrl.trim(),
      description: description.trim(),
      isFavorite: Boolean(isFavorite),
    });

    return res.status(201).json({ artifact: doc.toJSON() });
  } catch (err) {
    console.error('Create artifact error:', err);
    return res.status(500).json({ error: 'Failed to create artifact.' });
  }
});

router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const artifactId = Number(req.params.id);
    const updates = {};
    const { title, category, year, yearLabel, location, imageUrl, description } = req.body || {};

    if (title !== undefined) updates.title = String(title).trim();
    if (category !== undefined) {
      if (!CATEGORIES.includes(category)) {
        return res.status(400).json({ error: 'Invalid artifact category.' });
      }
      updates.category = category;
    }
    if (year !== undefined && Number.isFinite(Number(year))) updates.year = Number(year);
    if (yearLabel !== undefined) updates.yearLabel = String(yearLabel).trim();
    if (location !== undefined) updates.location = String(location).trim();
    if (imageUrl !== undefined) updates.imageUrl = String(imageUrl).trim();
    if (description !== undefined) updates.description = String(description).trim();

    const updated = await Artifact.findOneAndUpdate(
      { artifactId },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ error: 'Artifact not found.' });
    }

    return res.json({ artifact: updated.toJSON() });
  } catch (err) {
    console.error('Update artifact error:', err);
    return res.status(500).json({ error: 'Failed to update artifact.' });
  }
});

router.patch('/:id/favorite', async (req, res) => {
  try {
    const artifactId = Number(req.params.id);
    const artifact = await Artifact.findOne({ artifactId });
    if (!artifact) {
      return res.status(404).json({ error: 'Artifact not found.' });
    }

    artifact.isFavorite = !artifact.isFavorite;
    await artifact.save();
    return res.json({ artifact: artifact.toJSON() });
  } catch (err) {
    console.error('Toggle favorite error:', err);
    return res.status(500).json({ error: 'Failed to update favorite status.' });
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const artifactId = Number(req.params.id);
    const deleted = await Artifact.findOneAndDelete({ artifactId });
    if (!deleted) {
      return res.status(404).json({ error: 'Artifact not found.' });
    }
    return res.json({ deletedId: artifactId });
  } catch (err) {
    console.error('Delete artifact error:', err);
    return res.status(500).json({ error: 'Failed to delete artifact.' });
  }
});

module.exports = router;
