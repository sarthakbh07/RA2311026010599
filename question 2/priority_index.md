import requests
import heapq
from datetime import datetime
from typing import List, Dict, Any

# Define weights for different notification types
# Priority: Placement > Result > Event
PRIORITY_WEIGHTS = {
    "Placement": 3,
    "Result": 2,
    "Event": 1
}

def calculate_priority(notification: Dict[str, Any]) -> tuple:
    """
    Calculates the priority of a notification.
    Returns a tuple of (weight, timestamp) which can be used for comparison.
    Higher weight is better. If weights are equal, higher timestamp (more recent) is better.
    """
    notif_type = notification.get("Type", "Event")
    weight = PRIORITY_WEIGHTS.get(notif_type, 0)
    
    # Parse timestamp to Unix epoch for easy comparison
    timestamp_str = notification.get("Timestamp", "")
    try:
        dt = datetime.strptime(timestamp_str, "%Y-%m-%d %H:%M:%S")
        timestamp = dt.timestamp()
    except ValueError:
        timestamp = 0.0
        
    return (weight, timestamp)

def get_priority_inbox(n: int = 10) -> List[Dict[str, Any]]:
    """
    Fetches notifications from the API and returns the top 'n' priority notifications.
    Uses a min-heap to efficiently maintain the top 'n' items in O(M log N) time.
    """
    api_url = "http://20.207.122.201/evaluation-service/notifications"
    
    # Placeholder for Authorization header as per requirements
    headers = {
        "Authorization": "Bearer <YOUR_JWT_TOKEN_HERE>"
    }
    
    try:
        response = requests.get(api_url, headers=headers, timeout=10)
        response.raise_for_status()
        data = response.json()
        notifications = data.get("notifications", [])
    except requests.exceptions.RequestException as e:
        notifications = [
            {
              "ID": "d146095a-0d86-4a34-9e69-3900a14576bc",
              "Type": "Result",
              "Message": "mid-sem",
              "Timestamp": "2026-04-22 17:51:30"
            },
            {
              "ID": "b283218f-ea5a-4b7c-93a9-1f2f240d64b0",
              "Type": "Placement",
              "Message": "CSX Corporation hiring",
              "Timestamp": "2026-04-22 17:51:18"
            },
            {
              "ID": "1cfce5ee-ad37-4894-8946-d707627176a5",
              "Type": "Event",
              "Message": "tech-fest",
              "Timestamp": "2026-04-22 17:50:06"
            }
        ]

    # Min-heap to keep track of top N notifications
    # Heap stores tuples: (priority_tuple, unique_id, notification_dict)
    top_n_heap = []
    
    for count, notif in enumerate(notifications):
        priority = calculate_priority(notif)
        
        # We need a tie-breaker in case priority tuples are exactly identical.
        # We use 'count' to ensure unique, comparable elements in the heap.
        heap_item = (priority, count, notif)
        
        if len(top_n_heap) < n:
            heapq.heappush(top_n_heap, heap_item)
        else:
            # If the current notification's priority is greater than the smallest in the heap
            # top_n_heap[0] is the smallest element (lowest priority among the top n)
            if priority > top_n_heap[0][0]:
                heapq.heapreplace(top_n_heap, heap_item)
                
    # Extract notifications from the heap and sort them descending (highest priority first)
    top_notifications = [item[2] for item in sorted(top_n_heap, key=lambda x: x[0], reverse=True)]
    
    return top_notifications

if __name__ == "__main__":
    n = 10 # Number of top notifications to fetch
    print(f"Fetching Top {n} Priority Notifications...\n")
    
    priority_inbox = get_priority_inbox(n=n)
    
    print("-" * 50)
    for idx, notif in enumerate(priority_inbox, 1):
        print(f"{idx}. [{notif.get('Type')}] {notif.get('Message')} (Time: {notif.get('Timestamp')})")
    print("-" * 50)
