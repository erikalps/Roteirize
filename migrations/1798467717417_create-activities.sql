-- Up Migration
CREATE TABLE activities(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
    title varchar(120) NOT NULL,
    date DATE NOT NULL,
    start_time TIME,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_activities_trip_id ON activities(trip_id);

-- Down Migration
DROP TABLE activities;