# Theory Class 3 — Report: Introduction to FastAPI & ASGI (Uvicorn)

**Course:** Backend Development (`CSFS3008P`) — Unit 2  
**Student:** Gaurav Bhaskar (`590012457`)  
**Directory:** `BACKEND/TheoryClass/Unit2/class3/`

---

## 1. Objective
To build a minimal Python REST endpoint using **FastAPI** and run it with the **Uvicorn** ASGI server.

---

## 2. Implementation Summary
- **`main.py`:** Initializes `app = FastAPI()` and defines `GET /` returning `{"message": "Hello, REST!"}`.
- **`main2.py`:** Extends `main.py` with programmatic server execution via `uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)`.

---

## 3. Key Learning Outcomes
- Understood ASGI (Asynchronous Server Gateway Interface) and how Uvicorn serves FastAPI apps with live reload.
- Explored FastAPI's automatic OpenAPI/Swagger documentation at `/docs`.
