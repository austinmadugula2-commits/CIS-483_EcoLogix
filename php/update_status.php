<?php 
header("Content-Type: application/json"); 
require_once "db.php"; 
 
if ($_SERVER["REQUEST_METHOD"] !== "POST") { 
    http_response_code(405); 
    echo json_encode(["error" => "Use POST"]); 
    exit; 
} 
 
$id     = (int) ($_POST["id"] ?? 0); 
$status = $_POST["status"] ?? ""; 
$allowedStatuses = ["Ready for Delivery", "Loaded", "En Route", "Delivered"]; 
 
if ($id <= 0 || !in_array($status, $allowedStatuses, true)) { 
    http_response_code(400); 
    echo json_encode(["error" => "Invalid package or status"]); 
    exit; 
} 
 
$check = $conn->prepare("SELECT id FROM packages WHERE id = ?"); 
$check->bind_param("i", $id); 
$check->execute(); 
if (!$check->get_result()->fetch_assoc()) { 
    http_response_code(404); 
    echo json_encode(["error" => "Package not found"]); 
    exit; 
} 
 
$stmt = $conn->prepare("UPDATE packages SET status = ? WHERE id = ?"); 
$stmt->bind_param("si", $status, $id); 
$stmt->execute(); 
 
$event = $conn->prepare("INSERT INTO transit_events (package_id, status) VALUES (?, ?)"); 
$event->bind_param("is", $id, $status); 
$event->execute(); 
 
echo json_encode(["success" => true, "id" => $id, "status" => $status]); 