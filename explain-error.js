// Turns any error into a status code and a message that is safe to show the user.
module.exports = function explainError(err) {
  if (err.name === 'ValidationError') {
    return { status: 400, message: Object.values(err.errors).map((e) => e.message).join(' ') };
  }
  if (err.name === 'CastError') return { status: 400, message: `Invalid value for ${err.path}.` };
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    return { status: 409, message: `That ${field === 'isbn' ? 'ISBN' : field} is already in use.` };
  }
  if (err.status < 500) return { status: err.status, message: err.message };
  return { status: 500, message: 'Something went wrong. Please try again.' };
};
