# Project structure

The existing MERN separation is preserved:

- `client/` — React frontend application.
- `server/` — Express/Node.js backend and API.
- `.gitignore` — files excluded from version control.
- `README.md` — project overview, setup, and usage documentation.

## Suggested workflow

1. Install frontend dependencies from `client/`.
2. Install backend dependencies from `server/`.
3. Configure database and authentication environment variables locally.
4. Start the API and frontend using the commands documented in the README.

Do not commit real credentials or production secrets. No application code or database content was changed.
