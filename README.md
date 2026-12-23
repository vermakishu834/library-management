# Library Management

Books, members, and issue/return with late fines. Built with Node.js, Express, MongoDB (Mongoose) and EJS.

## Run it

Needs Node.js 22.9 or newer and MongoDB running on your computer.

```
npm install
npm run dev
```

Open http://localhost:3000.

To use another database (such as MongoDB Atlas) or port, copy `.env.example` to `.env` and edit it.

## Files

| Path | Job |
|---|---|
| `app.js` | Starts the server, connects MongoDB, handles all errors |
| `models/` | Shape and rules of the data |
| `routes/` | What happens for each URL |
| `views/` | EJS pages |
| `public/style.css` | Styling: change colours in `:root` at the top |
| `public/app.js` | Opens and closes the add/edit form |
| `explain-error.js` | Turns errors into messages for the user |
| `test/` | Fine calculation tests: `npm test` |

## Rules

- A loan lasts 14 days, then the fine is ₹2 per day. Change both at the top of `models/Issue.js`.
- A book cannot be issued when no copy is free, or deleted while a copy is out.
- A member cannot be deleted while holding a book.

There is no login, so anyone who can open the site can change the data. Add one before putting it online.
