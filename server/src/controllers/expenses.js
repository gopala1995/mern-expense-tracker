const Expense = require('../models/Expense');

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const pick = ({ title, amount, type, category, date, note }) =>
  Object.fromEntries(Object.entries({ title, amount, type, category, date, note }).filter(([, v]) => v !== undefined));

exports.list = asyncHandler(async (req, res) => {
  const { type, category, q, from, to } = req.query;
  const filter = {};
  if (type) filter.type = String(type);
  if (category) filter.category = String(category);
  if (q) filter.title = { $regex: String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = new Date(from);
    if (to) filter.date.$lte = new Date(to);
  }
  res.json(await Expense.find(filter).sort({ date: -1, createdAt: -1 }));
});

exports.create = asyncHandler(async (req, res) => {
  res.status(201).json(await Expense.create(pick(req.body)));
});

exports.update = asyncHandler(async (req, res) => {
  const doc = await Expense.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
  if (!doc) return res.status(404).json({ message: 'Transaction not found' });
  res.json(doc);
});

exports.remove = asyncHandler(async (req, res) => {
  const doc = await Expense.findByIdAndDelete(req.params.id);
  if (!doc) return res.status(404).json({ message: 'Transaction not found' });
  res.json({ message: 'Deleted', id: doc._id });
});

exports.summary = asyncHandler(async (req, res) => {
  const [totals, byCategory] = await Promise.all([
    Expense.aggregate([{ $group: { _id: '$type', total: { $sum: '$amount' } } }]),
    Expense.aggregate([{ $match: { type: 'expense' } }, { $group: { _id: '$category', total: { $sum: '$amount' } } }, { $sort: { total: -1 } }]),
  ]);
  const income = totals.find((t) => t._id === 'income')?.total || 0;
  const expense = totals.find((t) => t._id === 'expense')?.total || 0;
  res.json({ income, expense, balance: income - expense, byCategory: byCategory.map((c) => ({ category: c._id, total: c.total })) });
});
