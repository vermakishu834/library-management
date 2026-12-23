# Library Management

**Live site: https://library-management-zpat.onrender.com**

The site needs the admin password. It sleeps when nobody visits, so the first visit can take about a minute to open.

Books, members, and issue/return with late fines. Built with Node.js, Express, MongoDB (Mongoose) and EJS.

## Run it on your own computer

Needs Node.js 22.9 or newer and MongoDB running on your computer.

1. Copy `.env.example` to `.env` and set `ADMIN_PASSWORD` (at least 10 characters).
2. Run:

```
npm install
npm run dev
```

Open http://localhost:3000 and log in with that password.

To use another database (such as MongoDB Atlas) or port, change it in `.env`. Never put `.env` on GitHub.

## Put it online for free

1. Create a free M0 cluster on MongoDB Atlas and copy its connection string.
2. Open [Deploy to Render](https://render.com/deploy?repo=https://github.com/vermakishu834/library-management). It reads `render.yaml`, which uses the free plan.
3. Enter `ADMIN_PASSWORD` and `MONGO_URL` when Render asks.

The free site sleeps after 15 minutes without visitors, so the next visit takes about a minute to open.

## Files

| Path | Job |
|---|---|
| `app.js` | Starts the server, connects MongoDB, handles all errors |
| `auth.js` | Admin login, logout and the check on every page |
| `render.yaml` | Free hosting settings for Render |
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
- Every page needs the admin login. Ten wrong passwords lock the login for 15 minutes.
