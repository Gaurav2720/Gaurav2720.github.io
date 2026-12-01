# Unit 3 Django — Report: Task Manager API (Middleware, Caching & Testing)

**Course:** Backend Development (`CSFS3008P`) — Unit 3  
**Student:** Gaurav Bhaskar (`590012457`)  
**Directory:** `BACKEND/TheoryClass/Unit3/dJango/`

---

## 1. Objective
To build a modular **Django** REST API demonstrating Unit 3 concepts: framework routing, custom middleware logging, in-memory caching, error handling, and automated unit tests.

---

## 2. Implementation Summary
- **`project_core/settings.py` & `urls.py`:** Configures `tasks` app, SQLite (`db.sqlite3`), `LocMemCache`, and `RequestTimingMiddleware`.
- **`tasks/models.py` & `admin.py`:** `Task` model (`title`, `description`, `completed`, `created_at`) with `to_dict()` serialization and Django Admin registration.
- **`tasks/middleware.py`:** `RequestTimingMiddleware` measures request execution time, logs `METHOD PATH -> STATUS (ms)`, and sets the `X-Process-Time-Ms` header.
- **`tasks/views.py` & `urls.py`:**
  - `GET /api/tasks/` — Uses `cache.get("all_tasks_list")` / `cache.set(..., timeout=30)` and reports `"source": "cache"` vs `"database"`.
  - `POST /api/tasks/` — Validates JSON and `title`, creates task (`201`), invalidates cache.
  - `GET / PATCH / DELETE /api/tasks/<id>/` — Handles `404` for missing tasks, `400` for invalid JSON, and invalidates cache on writes.
- **`tasks/tests.py`:** Automated `TestCase` verifying creation, cache hits, `X-Process-Time-Ms` header, and `400`/`404` responses (`Ran 2 tests in 0.019s — OK`).

---

## 3. Key Learning Outcomes
- Learned how Django middleware wraps every request/response cycle and how caching with write invalidation reduces database queries.
