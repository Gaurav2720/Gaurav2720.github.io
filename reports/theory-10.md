# Unit 5 Kafka — Report: Event-Driven Attendance Microservices

**Course:** Backend Development (`CSFS3008P`) — Unit 5  
**Student:** Gaurav Bhaskar (`590012457`)  
**Directory:** `BACKEND/TheoryClass/Unit5/KAFKA/`

---

## 1. Objective
To build an event-driven **Attendance System** using **Apache Kafka** and **KafkaJS**, demonstrating asynchronous communication, eventual consistency, and consumer-group fault tolerance across decoupled microservices.

---

## 2. Implementation Summary
- **`kafka.js`:** Shared KafkaJS client (`clientId: 'kafka-attendance'`, broker `localhost:9092`).
- **`attendance-service.js` (Port `3001` — Producer):**
  - `POST /attendance` validates `studentId` and `status` (`PRESENT` / `ABSENT`), publishes an event to the `attendance` topic keyed by `studentId`, and immediately returns `202 Accepted`.
- **`records-service.js` (Port `3002` — Consumer `records-group`):**
  - Consumes `attendance` events, simulates a 3-second persistence delay, updates `attendance.json` (`present`/`absent` counts + `history`), and exposes `GET /attendance` and `GET /attendance/:studentId`.
- **`alert-service.js` (Consumer `alert-group`):**
  - Independently consumes every `attendance` event and logs an absence alert to `parentEmail` when `status === "ABSENT"`, or a check-in confirmation when `PRESENT`.
- **`start.js` (`npm start`):** Single-command launcher that starts Kafka (if not running on `9092`), ensures the `attendance` topic exists via `kafka.admin()`, and runs all 3 microservices together with `Ctrl+C` cleanup.

---

## 3. Key Learning Outcomes
- Understood how Kafka topics and distinct consumer groups enable fan-out event processing without tight REST coupling.
- Observed eventual consistency (3-second lag between `202` response and `records-service` persistence) and message replay when a consumer restarts.
