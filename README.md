# MedCare Plus - Hospital Appointment System

## Setup and Run Instructions

### 1. MongoDB Setup
Ensure you have MongoDB running locally or a MongoDB Atlas connection string.
Update the `backend/.env` file with your `MONGO_URI`. An example is provided in `.env.example`.

Required Environment Variables:
- `MONGO_URI`: The MongoDB connection string
- `PORT`: (Optional) The port for the Express server

### 2. Backend Setup
Navigate to the backend directory, install dependencies, and start the server.
```bash
cd backend
npm install
npm start
```
The backend will run on `http://localhost:5000`.

### 3. Frontend Setup
Navigate to the frontend directory, install dependencies, and start the Vite dev server.
```bash
cd frontend
npm install
npm run dev
```
The frontend will run on the URL provided by Vite (typically `http://localhost:5173`).
