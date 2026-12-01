# Unit 4 Docker & CI/CD — Report: Containerization & Automated Pipelines

**Course:** Backend Development (`CSFS3008P`) — Unit 4  
**Student:** Gaurav Bhaskar (`590012457`)  
**Directory:** `BACKEND/TheoryClass/Unit4/class_docker/`

---

## 1. Objective
To containerize a backend REST service using **Docker** and design an automated **GitHub Actions CI/CD** pipeline for testing, building, and pushing container images.

---

## 2. Implementation Summary
- **Dockerized Express Student API (`Dockerfile`, `.dockerignore`, `student-app.js`, `app.js`):**
  - Uses `node:18-alpine` base image, `WORKDIR /usr/src/app`, dependency layer caching (`COPY package*.json ./` + `npm ci --only=production`), exposes port `3000`, and runs `node student-app.js`.
  - `student-app.js` provides `GET /`, `GET /students`, `GET /students/:id`, `POST /students`, and `DELETE /students/:id` bound to `0.0.0.0:3000`.
- **FastAPI Multi-Stage Docker & GitHub Actions Blueprint (`README.md`):**
  - Documents a two-stage `python:3.11-slim` Dockerfile with non-root `appuser` and `/health` check, plus a GitHub Actions workflow (`pytest`, `flake8`, Docker Buildx, Docker Hub push using GitHub Secrets).

---

## 3. Key Learning Outcomes
- Learned Docker image layer optimization, `.dockerignore` exclusions, binding services to `0.0.0.0` inside containers, and CI/CD secret management.
