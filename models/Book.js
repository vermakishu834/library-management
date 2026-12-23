const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Title is required.'], trim: true },
  author: { type: String, required: [true, 'Author is required.'], trim: true },
  isbn: { type: String, required: [true, 'ISBN is required.'], trim: true, unique: true },
  copies: {
    type: Number,
    cast: 'Copies must be a number.',
    required: [true, 'Number of copies is required.'],
    min: [1, 'There must be at least 1 copy.'],
    validate: { validator: Number.isInteger, message: 'Copies must be a whole number.' },
  },
  issued: { type: Number, default: 0 },
});

bookSchema.virtual('available').get(function () {
  return this.copies - this.issued;
});

module.exports = mongoose.model('Book', bookSchema);
