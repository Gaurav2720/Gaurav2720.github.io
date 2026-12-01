# Theory Class 5 — Report: HTTP Cookies & State Management

**Course:** Backend Development (`CSFS3008P`) — Unit 1  
**Student:** Gaurav Bhaskar (`590012457`)  
**Directory:** `BACKEND/TheoryClass/Unit1/class5/`

---

## 1. Objective
To understand how stateless HTTP maintains client-server state using **HTTP Cookies** and `cookie-parser` in Express.js.

---

## 2. Implementation Summary (`Express-session/app.js`)
- Registers `cookieParser()` middleware on an Express server running on port `3000`.
- **`GET /setcookie`:** Calls `res.cookie('username', 'JohnDoe', { maxAge: 3600000, httpOnly: true, secure: false })` to issue a 1-hour `HttpOnly` cookie.
- **`GET /getcookie`:** Reads `req.cookies.username` and greets the user if present.
- **`GET /deletecookie`:** Clears the cookie via `res.clearCookie('username')`.

---

## 3. Key Learning Outcomes
- Understood cookie attributes (`maxAge`, `httpOnly`, `secure`) and how `httpOnly: true` protects cookies from client-side JavaScript access.
- Compared client-side cookies against server-side sessions (`express-session`).
