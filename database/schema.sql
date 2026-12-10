
-- Vehicle Analytics System Database

CREATE TABLE IF NOT EXISTS streams (
    id SERIAL PRIMARY KEY,
    camera_name VARCHAR(100) NOT NULL,
    location VARCHAR(200),
    rtsp_url TEXT,
    status VARCHAR(20) DEFAULT 'inactive',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vehicles (
    id SERIAL PRIMARY KEY,
    vehicle_type VARCHAR(50) NOT NULL,
    vehicle_color VARCHAR(50),
    confidence FLOAT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS detection_events (
    id SERIAL PRIMARY KEY,
    vehicle_id INTEGER REFERENCES vehicles(id),
    stream_id INTEGER REFERENCES streams(id),
    direction VARCHAR(20),
    detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for faster analytics queries

CREATE INDEX IF NOT EXISTS idx_vehicle_type
ON vehicles(vehicle_type);

CREATE INDEX IF NOT EXISTS idx_detection_time
ON detection_events(detected_at);

CREATE INDEX IF NOT EXISTS idx_detection_vehicle
ON detection_events(vehicle_id);
