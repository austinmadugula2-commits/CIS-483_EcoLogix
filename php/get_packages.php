<?php
header("Content-Type: application/json");
require_once "db.php";

$sql = "SELECT id, tracking, weight, dimensions, destination,
        priority, status, updated_at FROM packages";

// Hide delivered packages when requested by the Courier page
if (isset($_GET["active"])) {
    $sql .= " WHERE status <> 'Delivered'";
}

// Urgent packages first, then oldest first
$sql .= " ORDER BY (priority = 'Urgent') DESC, id";

$result = $conn->query($sql);
$packages = [];

while ($row = $result->fetch_assoc()) {
    $packages[] = $row;
}

echo json_encode($packages);