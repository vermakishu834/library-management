const path = require('node:path');
const express = require('express');
const mongoose = require('mongoose');
const explainError = require('./explain-error');

const app = express();

// The host's proxy adds the visitor's address, which the login limit needs.
app.set('trust proxy', 1);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));

app.locals.formatDate = (date) => date.toLocaleDateString('en-IN', { dateStyle: 'medium' });
// Gives each book its own binding colour, the same one on every page.
app.locals.cloth = (book) => (book ? `cloth-${parseInt(book.id.slice(-2), 16) % 7}` : 'cloth-none');

app.use(require('./auth'));
app.get('/', (req, res) => res.redirect('/books'));
app.use('/books', require('./routes/books'));
app.use('/members', require('./routes/members'));
app.use('/issues', require('./routes/issues'));

app.use((req, res) => {
  res.status(404).render('error', { title: 'Page not found', message: 'Check the address, or pick a page from the menu.' });
});

// Express sends every error here, including rejected promises from async routes.
app.use((err, req, res, next) => {
  const { status, message } = explainError(err);
  if (status >= 500) console.error(err);
  res.status(status).render('error', { title: 'That did not work', message });
});

async function start() {
  await mongoose.connect(process.env.MONGO_URL || 'mongodb://127.0.0.1:27017', {
    dbName: 'library',
  });
  console.log('MongoDB connected');

  const port = process.env.PORT || 3000;
  app.listen(port, (err) => {
    if (err) throw err;
    console.log(`Open http://localhost:${port}`);
  });
}

start().catch((err) => {
  console.error('Could not start:', err.message);
  process.exit(1);
});
