# SwiftParcel — Courier Booking & Tracking System

**Course:** ITUE301 · Advanced Web Development Frameworks (Set A)  
**Stack:** React 18 (Vite) · Express.js · MongoDB + Mongoose · JWT · bcryptjs · node-cache · Node.js EventEmitter

---

## 1. Project Setup & Run Instructions

### Prerequisites
- Node.js (v18+ recommended; tested on `v24.21.0`)
- MongoDB Community Server running locally on `127.0.0.1:27017` (or a MongoDB Atlas URI)

### MongoDB Setup
1. Start the local MongoDB service (`MongoDB`) or obtain your Atlas connection string.
2. Copy the backend environment template and set your connection string and JWT secret:
   ```bash
   cd backend
   cp .env.example .env
   ```
   Edit `backend/.env`:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=your_long_random_secret_here
   PORT=5000
   ```

### Backend Setup & Seed
```bash
cd backend
npm install
npm run seed
npm start        # or: node server.js
```
The API listens on `http://localhost:5000/api/v1`.

### Frontend Setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Ensure `frontend/.env` contains:
```env
VITE_API_URL=http://localhost:5000/api/v1
```
Open the Vite URL (default `http://localhost:5173`).

### Seeded Test Credentials
| Role | Email | Password |
| --- | --- | --- |
| Customer 1 | `aarav.desai@swiftparcel.in` | `Customer@123` |
| Customer 2 | `meera.patel@swiftparcel.in` | `Customer@123` |
| Agent | `agent@swiftparcel.in` | `Agent@123` |

---

## 2. REST Endpoints (`/api/v1`)

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public | Register customer (hashes password, forces role `customer`) |
| `POST` | `/api/v1/auth/login` | Public | Verify credentials and issue 1h JWT (`id`, `role`) |
| `GET` | `/api/v1/hubs` | Public | List hubs (`X-Cache: MISS` / `HIT` via `node-cache`) |
| `PATCH` | `/api/v1/hubs/:id` | Agent | Toggle `isOperational` and invalidate `hubs:all` cache |
| `POST` | `/api/v1/parcels` | Customer | Validate, verify operational hub, compute charge, emit `parcel-booked` |
| `GET` | `/api/v1/parcels/my` | Customer | List logged-in customer's parcels newest first with populated hub |
| `GET` | `/api/v1/parcels` | Agent | List all parcels for dispatch status progression |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Owner | Cancel own `booked` parcel (403 if non-owner, 400 if not `booked`) |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent | Advance status forward-only (`booked -> in-transit -> out-for-delivery -> delivered`) |

---

## 3. Richardson Maturity Model Level (Task 3)

This API reaches **Richardson Maturity Model Level 2**: it exposes distinct resource URIs (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/auth`), uses standard HTTP verbs (`GET`, `POST`, `PATCH`) semantically, and returns meaningful HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`).  
It does not reach Level 3 because responses return plain JSON data without hypermedia (`HATEOAS`) navigation links.

---

## 4. Lazy Loading & Bundle-Size Measurement (Task 2)

Measured via `npm run build` inside `/frontend` before and after loading `AgentPanel` with `React.lazy` + `Suspense`:

| Build Configuration | Main JS Bundle Size (kB) | Separate `AgentPanel` Chunk |
| --- | --- | --- |
| Before `React.lazy` (eager import) | `195.45 kB` (gzip `62.04 kB`) | None |
| After `React.lazy` + `Suspense` | `190.97 kB` (gzip `61.38 kB`) | `AgentPanel-B_TMgmqP.js` — `5.69 kB` (gzip `2.05 kB`) |

---

## 5. Cache Response-Time Measurement (Task 5)

Measured against `GET /api/v1/hubs` (via `npm run bench` against live Express + MongoDB):

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| Reading 1 | `8.59` | `2.85` |
| Reading 2 | `7.68` | `2.20` |
| Reading 3 | `6.80` | `2.74` |
| **Average** | **`7.69 ms`** | **`2.60 ms`** |

**Interpretation:** Cache hits cut average `GET /api/v1/hubs` response time from `7.69 ms` to `2.60 ms` (~66% faster) because `node-cache` serves the hub list directly from process memory without querying MongoDB.

---

## 6. Scaling Analysis (Task 5)

If SwiftParcel runs 3 backend instances behind a load balancer, `node-cache` fails because each Node process holds an isolated in-memory cache: when an agent updates a hub on Instance A (`cache.del`), Instances B and C continue serving stale hub data until their 60s TTL expires. Similarly, the in-process `EventEmitter` only notifies listeners inside the single instance that handled `POST /parcels`, and pending 2-second SMS jobs are lost if that process crashes or restarts. To keep the API truly stateless behind a load balancer (matching our stateless JWT authentication), replace `node-cache` with a shared **Redis** cache and replace `EventEmitter` with a durable distributed message queue such as **BullMQ (Redis)**, **RabbitMQ**, or **Kafka** consumed by separate worker processes.
