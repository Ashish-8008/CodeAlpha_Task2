# Mini Social Media App (Express + SQLite)

## Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Start the server:
   ```
   npm start
   ```

3. Open `http://localhost:3000` in your browser.

## Notes
- This is a minimal educational scaffold. It uses JWT for auth (stored in localStorage).
- The database is SQLite file `database.sqlite` in project root.
- For production you should:
  - Use HTTPS
  - Store JWT secret securely
  - Use stronger session management and CSRF protection
  - Add input validation and rate limiting
