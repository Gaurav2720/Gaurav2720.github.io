# Theory Assignment 2 — Report: PostgreSQL as SQL + NoSQL (Working with JSONB)

**Course:** Backend Development (`CSFS3008P`)  
**Semester:** 5th Semester  
**Student:** Gaurav Bhaskar (`590012457`)  
**Topic:** PostgreSQL `JSONB`, GIN Indexing, Containment Queries & SQL vs. NoSQL Comparison  
**Directory:** `BACKEND/TheoryClass/Assignment/PostgreSQL JSONB/`

---

## Part A — Conceptual Questions

### 1. What is `jsonb` in PostgreSQL, and how does it differ from `json`?
PostgreSQL provides two JSON column types: `json` and `jsonb` (Binary JSON). Although both accept valid JSON input, they differ significantly in internal representation and performance:

- **Storage Format:** `json` stores an exact copy of the input text, preserving whitespace, indentation, key order, and duplicate keys. `jsonb` parses the input into a decomposed binary tree format, stripping whitespace, normalizing key order, and keeping only the last value for duplicate keys.
- **Write Speed:** `json` is slightly faster on `INSERT` and `UPDATE` because PostgreSQL only validates syntax and writes raw text, whereas `jsonb` incurs binary parsing overhead.
- **Query & Index Speed:** `jsonb` is orders of magnitude faster for reads and filtering because PostgreSQL traverses the binary structure directly without re-parsing text on every query. More importantly, `jsonb` supports **GIN (Generalized Inverted Index)** indexes natively, while `json` only supports functional/expression indexes.

```sql
CREATE TABLE logs (
    id SERIAL PRIMARY KEY,
    raw_payload JSON,
    parsed_payload JSONB
);
```

### 2. How can PostgreSQL work as both a SQL and a NoSQL database in the same table?
PostgreSQL achieves a hybrid relational-document model by allowing strictly typed relational columns (`INTEGER`, `VARCHAR`, `NUMERIC`, `TIMESTAMP`, foreign keys) to coexist with a schema-flexible `JSONB` column in the same table. Core business fields that require strong integrity, constraints, and joins remain standard SQL columns, while variable or category-specific attributes live inside `JSONB`.

For example, in a product catalog, every item has an `id`, `name`, `category`, and `price`, but a laptop needs `cpu` and `ram_gb` while a chair needs `material` and `weight_capacity_kg`.

```sql
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(50) NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    attributes JSONB NOT NULL DEFAULT '{}'::jsonb
);
```

### 3. `jsonb` Query Operators: `->`, `->>`, `@>`, and `?`
- `->` extracts a JSON object field or array element and returns **`jsonb`** (retaining JSON quotes/types, useful for chaining).
- `->>` extracts a JSON field and returns **`text`** (plain string, useful for `ILIKE` or casting like `::int`).
- `@>` checks **containment** (`boolean`): whether the left `jsonb` contains the right `jsonb` structure.
- `?` checks **key existence** (`boolean`): whether a string exists as a top-level key.

```sql
-- -> returns jsonb: {"cpu": "M3 Pro", ...}
SELECT attributes -> 'specs' FROM products WHERE name = 'MacBook Pro 14';

-- ->> returns plain text: 'Apple'
SELECT attributes ->> 'brand' AS brand FROM products WHERE name = 'MacBook Pro 14';

-- @> returns boolean (true for rows containing tag "laptop")
SELECT name FROM products WHERE attributes @> '{"tags": ["laptop"]}';

-- ? returns boolean (true for rows with top-level key "warranty_years")
SELECT name FROM products WHERE attributes ? 'warranty_years';
```

### 4. How does a GIN index on a `jsonb` column change query performance?
A standard B-tree index can only index a single extracted scalar expression (e.g., `((attributes ->> 'brand'))`). By contrast, a **GIN (Generalized Inverted Index)** decomposes the entire `jsonb` document into an inverted map of keys and values pointing to matching row IDs.

- **Queries accelerated by GIN (`jsonb_ops`):** Containment (`@>`), key existence (`?`, `?|`, `?&`), and JSONPath existence queries avoid full sequential table scans on large datasets and instead perform fast bitmap index scans.
- **Queries NOT helped by a default GIN index:** Wildcard or substring text searches (`attributes ->> 'brand' ILIKE '%app%'`) and numeric range comparisons on extracted paths (`(attributes #>> '{specs, ram_gb}')::int >= 32`), because GIN indexes key/value tokens rather than ordered scalar ranges or substrings.

```sql
CREATE INDEX idx_products_attributes_gin ON products USING gin (attributes);
EXPLAIN ANALYZE SELECT name FROM products WHERE attributes @> '{"tags": ["laptop"]}';
```

### 5. PostgreSQL + `jsonb` vs. MongoDB
- **Transactions:** PostgreSQL provides mature multi-table ACID transactions by default; MongoDB supports multi-document ACID transactions at higher coordination overhead.
- **Joins:** PostgreSQL excels at relational `JOIN` operations across normalized tables (`users`, `orders`, `products`), whereas MongoDB's `$lookup` is less efficient for complex relational queries.
- **Schema Enforcement:** PostgreSQL enforces strict types on core columns while allowing flexible `JSONB` attributes; MongoDB is schema-less by default with optional JSON Schema validation.
- **Horizontal Scaling:** MongoDB provides built-in automatic sharding across distributed clusters; PostgreSQL scales vertically by default and relies on extensions like Citus or read replicas for horizontal scaling.

**Conclusion:** Use PostgreSQL + `jsonb` when core entities are relational and transactional with some variable metadata; choose MongoDB when massive horizontal write sharding and pure document storage are the primary requirements.

---

## Part B — Practical Implementation Summary

### 1. Database Schema & Indexing (`schema.sql`)
- Defines `products (id, name, category, price, attributes JSONB, created_at)`.
- Seeds 4 heterogeneous products across `Electronics`, `Furniture`, and `Audio` (`Dell XPS 15`, `MacBook Pro 14`, `Ergonomic Mesh Chair`, `Sony WH-1000XM5`).
- Creates both a GIN index (`idx_products_attributes_gin`) for `@>` containment queries and an expression B-tree index (`idx_products_attributes_brand`) for `brand` lookups.
- Includes non-destructive update and query examples, such as `attributes || '{"discount_pct": 10}'::jsonb` for adding keys without `ALTER TABLE`, numeric casting `(attributes #>> '{specs, ram_gb}')::int >= 32`, and `EXPLAIN ANALYZE`.

### 2. Interactive Express + EJS Explorer (`server.js` & `views/index.ejs`)
- Runs on `http://localhost:4000` using `express`, `pg`, `ejs`, and `dotenv`.
- Supports live filtering via:
  - `/?brand=Apple` → `WHERE attributes ->> 'brand' ILIKE $1`
  - `/?tag=laptop` → `WHERE attributes @> $1::jsonb`
- Includes a `Simulated Fallback Mode` (`fallbackProducts` in `server.js`) so the dashboard and active SQL query inspector remain demonstrable even when a local PostgreSQL service is offline.

### 3. MongoDB (`mongosh`) Equivalent Comparison
```javascript
// Insert heterogeneous product document in MongoDB
db.products.insertOne({
  name: "Dell XPS 15",
  category: "Electronics",
  price: 1499.99,
  attributes: {
    brand: "Dell",
    specs: { cpu: "Intel Core i7", ram_gb: 32, storage_gb: 1024 },
    tags: ["laptop", "ultrabook", "workstation"]
  }
});

// Equivalent query to PostgreSQL: (attributes #>> '{specs, ram_gb}')::int >= 32
db.products.find({ category: "Electronics", "attributes.specs.ram_gb": { $gte: 32 } });
```
In `mongosh`, nested dot-notation (`"attributes.specs.ram_gb"`) is concise and requires no `::int` casting, whereas PostgreSQL provides stronger relational guarantees, `JOIN` support, and SQL tooling alongside `JSONB` + GIN indexing.
