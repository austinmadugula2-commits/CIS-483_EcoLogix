<?php
header("Content-Type: application/json");
require_once "db.php";

$tracking = strtoupper(trim($_GET["tracking"] ?? ""));

$stmt = $conn->prepare(
    "SELECT id, tracking, weight, destination, priority,
    status, updated_at
    FROM packages WHERE tracking = ?"
);

$stmt->bind_param("s", $tracking);
$stmt->execute();

$package = $stmt->get_result()->fetch_assoc();

if (!$package) {
    http_response_code(404);
    echo json_encode([
        "error" => "No package found with tracking number $tracking"
    ]);
    exit;
}

// Retrieve transit history
$events = $conn->prepare(
    "SELECT status, event_time FROM transit_events
    WHERE package_id = ?
    ORDER BY event_time, id"
);

$events->bind_param("i", $package["id"]);
$events->execute();

$package["history"] = $events->get_result()->fetch_all(MYSQLI_ASSOC);

// Estimated carbon savings per delivery
$package["co2_saved_kg"] = 0.4;

echo json_encode($package);