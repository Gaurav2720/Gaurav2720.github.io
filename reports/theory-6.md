# Theory Class 4 — Report: FastAPI CRUD API & Pydantic Validation

**Course:** Backend Development (`CSFS3008P`) — Unit 2  
**Student:** Gaurav Bhaskar (`590012457`)  
**Directory:** `BACKEND/TheoryClass/Unit2/class4/`

---

## 1. Objective
To design and implement a RESTful **Student Management CRUD API** using **FastAPI** and **Pydantic** request/response models.

---

## 2. Implementation Summary (`main.py`)
- **Schemas:** `Student` (`id`, `name`, `branch`) and `StudentCreate` (`name`, `branch`) using Pydantic `BaseModel`.
- **Endpoints (Port `5000`):**
  - `GET /students` — Lists all students with optional `?branch=` query filtering.
  - `GET /students/{student_id}` — Returns a single student or raises `HTTPException(404)`.
  - `POST /students` — Validates payload, creates a new student, and returns `201 Created`.
  - `PUT /students/{student_id}` — Updates an existing student or returns `404`.
  - `DELETE /students/{student_id}` — Deletes a student and returns `204 No Content`.

---

## 3. Key Learning Outcomes
- Practiced automatic request validation, HTTP status codes (`201`, `204`, `404`), and interactive testing via `/docs`.
