# Theory Assignment 1 — Report: LocalStorage Notes Application

**Course:** Backend Development (`CSFS3008P`)  
**Semester:** 5th Semester  
**Student:** Gaurav Bhaskar (`590012457`)  
**Topic:** Client-Side Web Storage API (`localStorage`), JSON Serialization & Persistent State Management  
**Directory:** `BACKEND/TheoryClass/Assignment/LocalStorage Notes App/`

---

## 1. Objective
To design and implement a client-side Notes application (**NoteSphere**) that demonstrates persistent browser storage using `window.localStorage`, safe serialization/deserialization with `JSON.stringify()` and `JSON.parse()`, and full CRUD operations without a backend database.

---

## 2. Conceptual Foundation

### A. Web Storage API (`localStorage` vs `sessionStorage` vs HTTP Cookies)
The HTML5 Web Storage API provides key-value storage in the browser that strictly stores **UTF-16 strings**:

| Feature | `localStorage` | `sessionStorage` | HTTP Cookies |
| :--- | :--- | :--- | :--- |
| **Lifetime** | Persists across browser restarts until deleted | Cleared when the browser tab closes | Controlled by `Expires` / `Max-Age` |
| **Tab Scope** | Shared across all tabs of the same origin | Isolated per tab | Shared across tabs of the same domain |
| **Capacity** | ~5 MB – 10 MB per origin | ~5 MB – 10 MB per origin | ~4 KB |
| **Sent on HTTP Requests** | No (client-only) | No (client-only) | Yes (attached to every matching request) |
| **Best Use Cases** | Offline drafts, UI preferences, client cache | Multi-step form state, single-tab sessions | Session IDs, server-read auth tokens |

### B. The JSON Serialization Round-Trip
Because `localStorage.setItem(key, value)` coerces values to strings, passing a raw JavaScript object produces `"[object Object]"` and loses all fields. To preserve structured data:
1. **Write:** `localStorage.setItem(STORAGE_KEY, JSON.stringify(notes))`
2. **Read:** `JSON.parse(localStorage.getItem(STORAGE_KEY))` wrapped in `try...catch` to handle missing or corrupted payloads safely.

---

## 3. Implementation Architecture (`NoteSphere`)

### Files
- `index.html` — Two-column layout: note editor sidebar, `localStorage` diagnostic widget, search bar, category filter, summary stats, and responsive notes grid.
- `app.js` — Application state, `localStorage` persistence engine, CRUD handlers, search/category filtering, and XSS-safe rendering.
- `styles.css` — Dark-theme UI with category-specific badges (`Work`, `Study`, `Personal`, `Ideas`) and pinned-card highlights.

### Key Implemented Features
1. **Persistence Engine (`loadNotesFromStorage` & `saveNotesToStorage` in `app.js`)**:
   - Reads and parses `upes_backend_notes_v1` from `localStorage` with `Array.isArray(notes)` validation and `try...catch` error handling.
   - Seeds an initial welcome note on first load when storage is empty.
   - Catches `QuotaExceededError` / storage errors on `setItem()`.
2. **Full CRUD Operations**:
   - **Create:** Generates a unique ID (`generateUUID()`), stores `title`, `category`, `content`, `pinned`, `createdAt`, and `updatedAt`, and prepends to `notes`.
   - **Read:** Renders cards sorted with pinned notes first, updating total and pinned counters.
   - **Update:** `editNote(id)` loads the selected note into the form for in-place editing; `togglePin(id)` toggles pinned status.
   - **Delete:** `deleteNote(id)` removes individual entries after confirmation; `clearAllBtn` calls `localStorage.removeItem(STORAGE_KEY)`.
3. **Search, Filtering & Security**:
   - Case-insensitive live search across `title` and `content`, combined with category filtering (`ALL`, `Work`, `Study`, `Personal`, `Ideas`).
   - `escapeHTML()` sanitizes `note.title` and `note.content` via `document.createTextNode()` before DOM insertion to prevent XSS.
4. **Live Storage Diagnostics**:
   - `updateStorageDiagnostic()` computes exact byte size using `new Blob([payload]).size` and displays KB usage and percentage against a 5 MB reference bar.

---

## 4. Verification & Testing Checklist
- **Add & Refresh:** Create a note → refresh page → note remains visible and `upes_backend_notes_v1` is inspectable under `DevTools → Application → Local Storage`.
- **Edit & Pin:** Edit an existing note or toggle pin → refresh → updated content and pinned state persist.
- **Delete & Clear:** Delete a single note or click **Clear All LocalStorage** → refresh → removed entries stay deleted.
- **Search & Filter:** Filter by category and search keyword → matching subset renders dynamically without mutating stored data.

---

## 5. Limitations & Backend Expansion
While `localStorage` is ideal for offline drafts and preferences, it cannot replace a backend database for production applications because data is tied to a single browser, lacks server-side validation/authentication, and can be edited by any client script. In a full-stack architecture, `localStorage` works best as a fast client cache backed by REST APIs and a persistent database (such as PostgreSQL or MongoDB).
