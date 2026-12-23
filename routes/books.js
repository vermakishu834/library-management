const express = require('express');
const Book = require('../models/Book');
const explainError = require('../explain-error');

const router = express.Router();

// Take only the fields a user may set, so nobody can post their own "issued" count.
const bookFields = ({ title, author, isbn, copies }) => ({ title, author, isbn, copies });

// form: values to show in the open form, or null to keep it closed.
async function showBooks(req, res, form, err) {
  const { status, message } = err ? explainError(err) : { status: 200, message: null };
  if (status >= 500) throw err;

  const search = String(req.query.search ?? '').trim();
  const pattern = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const filter = search ? { $or: [{ title: pattern }, { author: pattern }, { isbn: pattern }] } : {};
  // shortcut: loads every matching book, add pagination past a few hundred books
  const books = await Book.find(filter).sort('title');
  res.status(status).render('books', { title: 'Books', books, search, form, error: message });
}

router.get('/', (req, res) => showBooks(req, res, null));

router.post('/', async (req, res) => {
  const fields = bookFields(req.body);
  try {
    const book = await Book.create(fields);
    res.redirect(`/books#spine-${book.id}`);
  } catch (err) {
    await showBooks(req, res, fields, err);
  }
});

router.get('/:id/edit', async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!book) return res.redirect('/books');
  await showBooks(req, res, book);
});

router.post('/:id', async (req, res) => {
  const fields = bookFields(req.body);
  try {
    await new Book(fields).validate();
    // The issued check is in the filter so it and the update happen as one step.
    const book = await Book.findOneAndUpdate(
      { _id: req.params.id, issued: { $lte: Number(fields.copies) } },
      fields,
    );
    if (!book) {
      const message = 'Copies cannot be fewer than the number currently issued.';
      throw Object.assign(new Error(message), { status: 409 });
    }
    res.redirect(`/books#book-${book.id}`);
  } catch (err) {
    await showBooks(req, res, { ...fields, id: req.params.id }, err);
  }
});

router.post('/:id/delete', async (req, res) => {
  const book = await Book.findOneAndDelete({ _id: req.params.id, issued: 0 });
  if (!book) {
    return res.status(409).render('error', {
      title: 'Book not deleted',
      message: 'Some copies of this book are still issued. Return them first.',
    });
  }
  res.redirect('/books');
});

module.exports = router;
