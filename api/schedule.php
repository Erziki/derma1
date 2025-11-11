<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    // Get active schedule configuration
    $query = "SELECT * FROM schedule WHERE isActive = TRUE ORDER BY updatedAt DESC LIMIT 1";
    $result = $conn->query($query);
    
    if (!$result) {
        http_response_code(500);
        die(json_encode(['error' => $conn->error]));
    }
    
    if ($result->num_rows > 0) {
        $schedule = $result->fetch_assoc();
        // Decode JSON fields
        $schedule['weeklyDays'] = json_decode($schedule['weeklyDays']);
        $schedule['specificSlots'] = json_decode($schedule['specificSlots']);
        echo json_encode($schedule);
    } else {
        // Return default schedule if none exists
        echo json_encode([
            'scheduleMode' => 'weekly',
            'weeklyDays' => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
            'workingHoursStart' => '09:00',
            'workingHoursEnd' => '16:30',
            'specificDate' => null,
            'specificSlots' => []
        ]);
    }
    
} else if ($method === 'POST') {
    // Create or update schedule
    $data = json_decode(file_get_contents('php://input'), true);
    
    $scheduleMode = $conn->real_escape_string($data['scheduleMode'] ?? 'weekly');
    $weeklyDays = json_encode($data['weeklyDays'] ?? []);
    $workingHoursStart = $conn->real_escape_string($data['workingHoursStart'] ?? '09:00');
    $workingHoursEnd = $conn->real_escape_string($data['workingHoursEnd'] ?? '16:30');
    $specificDate = isset($data['specificDate']) && $data['specificDate'] ? 
                    $conn->real_escape_string($data['specificDate']) : NULL;
    $specificSlots = json_encode($data['specificSlots'] ?? []);
    
    // Deactivate all previous schedules
    $deactivateQuery = "UPDATE schedule SET isActive = FALSE";
    $conn->query($deactivateQuery);
    
    // Insert new schedule
    if ($specificDate) {
        $query = "INSERT INTO schedule (scheduleMode, weeklyDays, workingHoursStart, workingHoursEnd, specificDate, specificSlots, isActive) 
                  VALUES ('$scheduleMode', '$weeklyDays', '$workingHoursStart', '$workingHoursEnd', '$specificDate', '$specificSlots', TRUE)";
    } else {
        $query = "INSERT INTO schedule (scheduleMode, weeklyDays, workingHoursStart, workingHoursEnd, specificSlots, isActive) 
                  VALUES ('$scheduleMode', '$weeklyDays', '$workingHoursStart', '$workingHoursEnd', '$specificSlots', TRUE)";
    }
    
    if ($conn->query($query) === TRUE) {
        http_response_code(201);
        echo json_encode([
            'success' => true,
            'id' => $conn->insert_id,
            'message' => 'Schedule saved successfully'
        ]);
    } else {
        http_response_code(500);
        echo json_encode(['error' => $conn->error]);
    }
    
} else if ($method === 'DELETE') {
    // Deactivate current schedule
    $query = "UPDATE schedule SET isActive = FALSE";
    
    if ($conn->query($query) === TRUE) {
        echo json_encode([
            'success' => true,
            'message' => 'Schedule deactivated'
        ]);
    } else {
        http_response_code(500);
        echo json_encode(['error' => $conn->error]);
    }
} else {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
}

$conn->close();
?>