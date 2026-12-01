# Theory Class 1 — Report: Express.js Setup & EJS Template Rendering

**Course:** Backend Development (`CSFS3008P`) — Unit 1  
**Student:** Gaurav Bhaskar (`590012457`)  
**Directory:** `BACKEND/TheoryClass/Unit1/Class1/`

---

## 1. Objective
To set up a Node.js web server using **Express.js** and configure **EJS (Embedded JavaScript)** as the view engine for server-side rendering (SSR).

---

## 2. Implementation Summary
- **`express-demo/server.js`:**
  - Configures Express with `app.set("view engine", "ejs")` and listens on port `3000`.
  - Defines an in-memory `students` array (`Aarav`, `Diya`, `Rohan`) and renders `home` on `GET /` and `students` (passing `{ students }`) on `GET /students`.
- **`task_2/`:**
  - Demonstrates dynamic EJS templates (`Student.ejs`, `views/home.ejs`) for rendering student data on the server.

---

## 3. Key Learning Outcomes
- Learned how Express handles HTTP `GET` routes and passes server-side data objects into `.ejs` templates via `res.render()`.
- Understood the difference between static HTML and server-side rendered dynamic pages.
