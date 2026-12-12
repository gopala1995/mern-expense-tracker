const mongoose = require('mongoose');

const CATEGORIES = ['Food', 'Transport', 'Housing', 'Health', 'Entertainment', 'Salary', 'Other'];

const expenseSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: [100, 'Title max 100 chars'] },
  amount: { type: Number, required: [true, 'Amount is required'], min: [0.01, 'Amount must be greater than 0'] },
  type: { type: String, enum: { values: ['income', 'expense'], message: 'Type must be income or expense' }, required: [true, 'Type is required'] },
  category: { type: String, enum: { values: CATEGORIES, message: 'Invalid category' }, default: 'Other' },
  date: { type: Date, default: Date.now },
  note: { type: String, trim: true, maxlength: 300 },
}, { timestamps: true });

expenseSchema.index({ date: -1 });

module.exports = mongoose.model('Expense', expenseSchema);
module.exports.CATEGORIES = CATEGORIES;
