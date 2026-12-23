const express = require('express');
const Book = require('../models/Book');
const Member = require('../models/Member');
const Issue = require('../models/Issue');

const router = express.Router();

router.get('/', async (req, res) => {
  const [books, members, active, history] = await Promise.all([
    Book.find({ $expr: { $lt: ['$issued', '$copies'] } }).sort('title'),
    Member.find().sort('name'),
    Issue.find({ returnedAt: null }).sort('dueAt').populate('book member'),
    Issue.find({ returnedAt: { $ne: null } }).sort('-returnedAt').limit(50).populate('book member'),
  ]);
  // The Members page links here with ?member=<id> so that member is already chosen.
  const chosenMember = req.query.member;
  res.render('issues', { title: 'Issue & return', books, members, active, history, chosenMember });
});

router.post('/', async (req, res) => {
  const member = await Member.findById(req.body.member);
  // Checking for a free copy and taking it is one step, so two people cannot get the last copy.
  const book = member && await Book.findOneAndUpdate(
    { _id: req.body.book, $expr: { $lt: ['$issued', '$copies'] } },
    { $inc: { issued: 1 } },
  );
  if (!book) {
    return res.status(409).render('error', {
      title: 'Book not issued',
      message: 'Choose a member and a book that has a copy available.',
    });
  }
  try {
    const issue = await Issue.create({ book: book._id, member: member._id });
    res.redirect(`/issues#slip-${issue.id}`);
  } catch (err) {
    await Book.updateOne({ _id: book._id }, { $inc: { issued: -1 } });
    throw err;
  }
});

router.post('/:id/return', async (req, res) => {
  // Matching returnedAt: null means a double click cannot return the same book twice.
  const issue = await Issue.findOneAndUpdate(
    { _id: req.params.id, returnedAt: null },
    { returnedAt: new Date() },
  );
  if (issue) await Book.updateOne({ _id: issue.book }, { $inc: { issued: -1 } });
  res.redirect('/issues');
});

module.exports = router;
