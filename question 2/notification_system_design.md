# Campus Notifications Microservice - System Design

## Stage 1: API Design & Real-time Mechanism

### Core Actions
1. **Fetch Notifications**: Retrieve a list of notifications for the logged-in student.
2. **Mark as Read**: Update the status of a specific notification or all notifications to "read".
3. **Receive Real-time Updates**: Get pushed notifications instantly when they are published.

### REST API Endpoints

#### 1. Fetch Notifications
- **Endpoint**: `GET /api/v1/notifications`
- **Headers**:
  ```json
  {
    "Authorization": "Bearer <JWT_TOKEN>"
  }
  ```
- **Query Parameters**: `?status=unread&limit=20&offset=0`
- **Response (200 OK)**:
  ```json
  {
    "data": [
      {
        "id": "d146095a-0d86-4a34-9e69-3900a14576bc",
        "type": "Result",
        "message": "mid-sem",
        "isRead": false,
        "createdAt": "2026-04-22T17:51:30Z"
      }
    ],
    "meta": {
      "totalUnread": 5
    }
  }
  ```

#### 2. Mark Notification as Read
- **Endpoint**: `PATCH /api/v1/notifications/:id/read`
- **Headers**:
  ```json
  {
    "Authorization": "Bearer <JWT_TOKEN>"
  }
  ```
- **Request Body**: Empty
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Notification marked as read."
  }
  ```

### Real-time Mechanism
For one-way real-time updates (Server to Client), **Server-Sent Events (SSE)** is the optimal choice. 
- **Why SSE?** Notifications are unidirectional (the server pushes data to the client). SSE operates over standard HTTP, avoids the overhead of establishing a full-duplex WebSocket connection, and natively supports automatic reconnections. If bidirectional communication (e.g., chat) were needed, WebSockets would be preferred.

---

## Stage 2: Database Schema & Scaling

### Database Choice
**PostgreSQL (Relational)**
- **Reasoning**: The relationship between students and notifications is highly structured. We need to maintain ACID properties when marking notifications as read. PostgreSQL also handles composite indexes exceptionally well, which is crucial for querying unread notifications ordered by time.

### Database Schema

**1. `students` Table**
| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY |
| `name` | VARCHAR | NOT NULL |
| `email` | VARCHAR | UNIQUE, NOT NULL |

**2. `notifications` Table**
| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY |
| `type` | VARCHAR | NOT NULL (Placement, Result, Event) |
| `message` | TEXT | NOT NULL |
| `created_at` | TIMESTAMP | DEFAULT NOW() |

**3. `student_notifications` Table (Mapping Table for Read Status)**
| Column | Type | Constraints |
| :--- | :--- | :--- |
| `student_id` | UUID | FOREIGN KEY REFERENCES students(id) |
| `notification_id` | UUID | FOREIGN KEY REFERENCES notifications(id) |
| `is_read` | BOOLEAN | DEFAULT FALSE |
| `read_at` | TIMESTAMP | NULL |
*(Primary Key: `student_id, notification_id`)*

### Scaling Strategies
As data volume grows to millions of notifications:
1. **Table Partitioning**: Partition the `student_notifications` and `notifications` tables by `created_at` (e.g., monthly partitions). Old partitions can be moved to slower storage.
2. **Archiving**: Move read and old notifications (e.g., older than 6 months) to a data warehouse or cold storage database to keep the operational database lightweight.
3. **Read Replicas**: Route `GET /api/v1/notifications` queries to read replicas to offload traffic from the primary write database.

### SQL Queries
**Insert Notification:**
```sql
INSERT INTO notifications (id, type, message) VALUES ('uuid', 'Placement', 'Hiring Event');
```

**Fetch Unread Notifications:**
```sql
SELECT n.id, n.type, n.message, n.created_at 
FROM notifications n
JOIN student_notifications sn ON n.id = sn.notification_id
WHERE sn.student_id = 'user-uuid' AND sn.is_read = FALSE
ORDER BY n.created_at DESC LIMIT 20;
```

---

## Stage 3: Query Optimization

**The Problematic Query:**
```sql
SELECT * FROM notifications WHERE studentID = 1042 AND isRead = false ORDER BY createdAt DESC;
```

**Why is it slow?**
As the database grows to 5,000,000 notifications, a simple index on `studentID` will force the database to scan all notifications for that student, filter out the read ones, and then perform a "filesort" (in-memory or on-disk sort) to order them by `createdAt`. Sorting a large number of rows iteratively takes O(N log N) time and is highly CPU and memory intensive.

**Optimization Strategy:**
To fix this, we need a **Composite Index** that matches the exact structure of the `WHERE` clause and the `ORDER BY` clause. This allows the database engine to locate the exact subset of rows and read them in the already-sorted order directly from the index.

**SQL to Fix:**
```sql
CREATE INDEX idx_student_unread_created ON notifications (studentID, isRead, createdAt DESC);
```
With this composite index, the database can rapidly jump to the node containing `studentID = 1042` and `isRead = false`, and since the index is structured with `createdAt DESC`, it can just read the top `n` rows instantly without any sorting overhead.

---

## Stage 6: Priority Inbox Implementation

### Maintaining Top 'n' Notifications Efficiently
To efficiently maintain the top 'n' most important notifications without sorting the entire array, we use a **Min-Heap (Priority Queue)** data structure.

**Algorithm:**
1. Define a weight for each type: `Placement = 3`, `Result = 2`, `Event = 1`.
2. Convert the `Timestamp` into a Unix epoch timestamp (integer/float).
3. The absolute priority can be represented as a tuple: `(Weight, Timestamp)`. 
4. Maintain a min-heap of size `n`. 
5. As we iterate through incoming notifications:
   - If the heap has fewer than `n` items, push the notification into the heap.
   - If the heap has `n` items, compare the current notification's priority with the smallest priority in the heap (which is always at the root). If the new notification has a higher priority, pop the smallest and push the new one (`heapreplace`).
6. Result: Processing a stream of $M$ notifications to find the top $N$ takes $O(M \log N)$ time and $O(N)$ space, which is far more efficient and scalable than sorting the entire list $O(M \log M)$.

*(Refer to `priority_inbox.py` for the functional implementation.)*
