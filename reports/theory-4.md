# Unit 2 ORM — Report: SQLAlchemy Declarative Relationships

**Course:** Backend Development (`CSFS3008P`) — Unit 2  
**Student:** Gaurav Bhaskar (`590012457`)  
**Directory:** `BACKEND/TheoryClass/Unit2/ORM/`

---

## 1. Objective
To implement relational database tables and bidirectional object relationships in Python using **SQLAlchemy 2.x ORM** and **SQLite** (`students.db`).

---

## 2. Implementation Summary (`main.py`)
- **Models (`declarative_base()`):**
  - `Department` — One-to-Many with `Student` and `Course` via `relationship(..., back_populates=...)`.
  - `Student` — `ForeignKey("departments.id")`, linked to `Department` and `Enrollment`.
  - `Course` — `ForeignKey("departments.id")`, linked to `Department` and `Enrollment`.
  - `Enrollment` — Association table with composite primary key (`student_id`, `course_id`), `semester`, and `grade`.
- **CRUD Operations:** Demonstrates `session.add()`, `session.query(...).filter(...)`, updating `student.branch`, `session.delete()`, and persisting changes with `session.commit()`.

---

## 3. Key Learning Outcomes
- Understood how `back_populates` keeps parent/child Python objects synchronized and how `session.commit()` persists in-memory ORM mutations to SQLite.
