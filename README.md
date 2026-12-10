# Vehicle Analytics System

A web-based vehicle detection and analytics system using computer vision.

## Features
- Vehicle detection using YOLO and OpenCV.
- Detection of Cars, Motorcycles, Buses, and Trucks.
- Store detection records in PostgreSQL.
- FastAPI backend.
- React dashboard with analytics charts.
- Detection history and CSV export.
- Video upload and processing.
- Download processed videos.

## Technology Stack
- Frontend: React, Vite, CSS
- Backend: Python, FastAPI
- Database: PostgreSQL
- Computer Vision: YOLO, OpenCV
- Charts: Chart.js

## Installation

### Backend
1. Open the backend folder.
2. Create and activate a Python virtual environment.
3. Install dependencies:
   pip install -r requirements.txt
   pip install -r ../detection/requirements.txt
4. Configure backend/.env using backend/.env.example.
5. Start the backend:
   python -m uvicorn app.main:app --reload

### Frontend
1. Open another terminal.
2. Go to the frontend folder.
3. Run:
   npm install
   npm run dev

## API Documentation
http://127.0.0.1:8000/docs

## Video Detection
Place a sample video inside video/samples/.

Run from the project root:
python detection/vehicle_detector.py

## Database
Database schema: database/schema.sql

## Security
Never upload your actual .env file, passwords, or private credentials.
