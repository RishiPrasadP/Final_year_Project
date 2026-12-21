import { Router } from 'express';
import mongoose from 'mongoose';
import { authenticate } from '../middlewares/auth.middleware.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';

const router = Router();

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

router.get('/articles', authenticate, async (req, res, next) => {
  try {
    const query = {};
    if (req.query.search) {
      const regex = new RegExp(escapeRegex(String(req.query.search)), 'i');
      query.$or = [{ title: regex }, { section_number: regex }, { summary: regex }];
    }
    if (req.query.code) query.code = String(req.query.code);
    if (req.query.category) query.category = String(req.query.category);

    const collection = mongoose.connection.collection('legal_documents');
    const docs = await collection.find(query).sort({ title: 1 }).limit(100).toArray();
    const serialized = docs.map(({ _id, ...rest }) => ({ id: String(_id), ...rest }));
    return sendSuccess(res, 200, 'Legal articles fetched', serialized);
  } catch (err) {
    return next(err);
  }
});

router.get('/articles/:id', authenticate, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      throw new ApiError(404, 'Article not found', 'ARTICLE_NOT_FOUND');
    }
    const collection = mongoose.connection.collection('legal_documents');
    const doc = await collection.findOne({ _id: new mongoose.Types.ObjectId(req.params.id) });
    if (!doc) {
      throw new ApiError(404, 'Article not found', 'ARTICLE_NOT_FOUND');
    }
    const { _id, ...rest } = doc;
    return sendSuccess(res, 200, 'Legal article fetched', { id: String(_id), ...rest });
  } catch (err) {
    return next(err);
  }
});

router.post('/bookmarks/:id', authenticate, async (req, res, next) => {
  try {
    await User.updateOne(
      { _id: req.user._id },
      { $addToSet: { bookmarked_articles: String(req.params.id) } },
    );
    return sendSuccess(res, 200, 'Article bookmarked', { bookmarked: true });
  } catch (err) {
    return next(err);
  }
});

export default router;
