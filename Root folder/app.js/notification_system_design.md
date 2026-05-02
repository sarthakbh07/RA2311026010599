# Notification System Design

## APIs
GET /notifications
POST /notifications
PATCH /notifications/{id}/read
GET /notifications/stream

## DB
notifications(
id UUID,
student_id INT,
type TEXT,
message TEXT,
is_read BOOLEAN,
created_at TIMESTAMP
)

## Index
(student_id, is_read, created_at DESC)

## Optimization
Use composite index

## Cache
Redis

## Queue
Kafka with retry + DLQ

## Priority
Placement > Result > Event