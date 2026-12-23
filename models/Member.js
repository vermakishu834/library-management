const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required.'], trim: true },
  email: {
    type: String,
    required: [true, 'Email is required.'],
    trim: true,
    lowercase: true,
    unique: true,
    match: [/^\S+@\S+\.\S+$/, 'Enter a valid email.'],
  },
  phone: {
    type: String,
    trim: true,
    match: [/^\d{10}$/, 'Phone must be 10 digits.'],
    required: [true, 'Phone is required.'],
  },
});

module.exports = mongoose.model('Member', memberSchema);
