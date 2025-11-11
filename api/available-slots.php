<?php
require_once 'config.php';

// Get active schedule
$scheduleQuery = "SELECT * FROM schedule WHERE isActive = TRUE ORDER BY updatedAt DESC LIMIT 1";
$scheduleResult = $conn->query($scheduleQuery);

if (!$scheduleResult || $scheduleResult->num_rows === 0) {
    // Return default schedule if none exists
    $schedule = [
        'scheduleMode' => 'weekly',
        'weeklyDays' => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        'workingHoursStart' => '09:00',
        'workingHoursEnd' => '16:30',
        'specificDate' => null,
        'specificSlots' => []
    ];
} else {
    $schedule = $scheduleResult->fetch_assoc();
    $schedule['weeklyDays'] = json_decode($schedule['weeklyDays']);
    $schedule['specificSlots'] = json_decode($schedule['specificSlots']);
}

// Get booked slots
$bookedQuery = "SELECT appointmentDate, appointmentTime FROM appointments WHERE status != 'cancelled'";
$bookedResult = $conn->query($bookedQuery);

$bookedSlots = [];
if ($bookedResult) {
    while ($row = $bookedResult->fetch_assoc()) {
        $key = $row['appointmentDate'] . '-' . $row['appointmentTime'];
        $bookedSlots[$key] = true;
    }
}

// Generate available slots for next 60 days
$availableSlots = [];
$today = new DateTime();

for ($i = 0; $i < 60; $i++) {
    $date = clone $today;
    $date->modify("+$i days");
    $dateStr = $date->format('Y-m-d');
    $dayName = $date->format('l');
    
    $slots = [];
    
    if ($schedule['scheduleMode'] === 'weekly') {
        // Check if this day is in the weekly schedule
        if (in_array($dayName, $schedule['weeklyDays'])) {
            // Generate time slots based on working hours
            $slots = generateTimeSlots(
                $schedule['workingHoursStart'], 
                $schedule['workingHoursEnd']
            );
        }
    } else if ($schedule['scheduleMode'] === 'specific' && $schedule['specificDate'] === $dateStr) {
        // Use specific slots for this date
        $slots = $schedule['specificSlots'];
    }
    
    // Filter out booked slots
    $availableSlots[$dateStr] = array_filter($slots, function($time) use ($dateStr, $bookedSlots) {
        $key = $dateStr . '-' . $time;
        return !isset($bookedSlots[$key]);
    });
    
    // Re-index array to remove gaps
    $availableSlots[$dateStr] = array_values($availableSlots[$dateStr]);
}

// Helper function to generate time slots
function generateTimeSlots($startTime, $endTime) {
    $slots = [];
    
    // Parse start and end times
    list($startHour, $startMinute) = explode(':', $startTime);
    list($endHour, $endMinute) = explode(':', $endTime);
    
    $start = new DateTime();
    $start->setTime($startHour, $startMinute);
    
    $end = new DateTime();
    $end->setTime($endHour, $endMinute);
    
    // Generate 30-minute intervals
    while ($start < $end) {
        $slots[] = $start->format('g:i A');
        $start->modify('+30 minutes');
    }
    
    return $slots;
}

header('Content-Type: application/json');
echo json_encode($availableSlots);

$conn->close();
?>