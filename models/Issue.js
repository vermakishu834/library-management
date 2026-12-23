const mongoose = require('mongoose');

const LOAN_DAYS = 14;
const FINE_PER_DAY = 2;
const DAY_MS = 24 * 60 * 60 * 1000;

function dueDate() {
  const date = new Date();
  date.setDate(date.getDate() + LOAN_DAYS);
  date.setHours(23, 59, 59, 999); // the whole due day counts as on time
  return date;
}

const issueSchema = new mongoose.Schema({
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  member: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true },
  issuedAt: { type: Date, default: Date.now },
  dueAt: { type: Date, default: dueDate },
  returnedAt: { type: Date, default: null },
});

// A returned book's fine stops at the return date; otherwise it grows until today.
issueSchema.virtual('fine').get(function () {
  const daysLate = Math.ceil(((this.returnedAt ?? new Date()) - this.dueAt) / DAY_MS);
  return Math.max(0, daysLate) * FINE_PER_DAY;
});

module.exports = mongoose.model('Issue', issueSchema);
