<?php
header("Content-Type: application/json");
require_once "db.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["error" => "Use POST"]);
    exit;
}

$tracking = strtoupper(trim($_POST["tracking"] ?? ""));
$weight = (float) ($_POST["weight"] ?? 0);
$dimensions = trim($_POST["dimensions"] ?? "");
$destination = trim($_POST["destination"] ?? "");
$priority = $_POST["priority"] ?? "Normal";
$status = "Checked In";

if (!preg_match('/^PKG-\d{5}$/', $tracking)) {
    http_response_code(400);
    echo json_encode(["error" => "Tracking number must look like PKG-12345"]);
    exit;
}

if ($destination === "" || $weight < 1 || $weight > 100) {
    http_response_code(400);
    echo json_encode(["error" => "Destination is required and weight must be 1-100 lbs"]);
    exit;
}

if (!in_array($priority, ["Normal", "Urgent"], true)) {
    $priority = "Normal";
}

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

try {
    $conn->begin_transaction();

    $stmt = $conn->prepare(
        "INSERT INTO packages
        (tracking, weight, dimensions, destination, priority, status)
        VALUES (?, ?, ?, ?, ?, ?)"
    );

    $stmt->bind_param(
        "sdssss",
        $tracking,
        $weight,
        $dimensions,
        $destination,
        $priority,
        $status
    );

    $stmt->execute();

    $packageId = $conn->insert_id;

    $event = $conn->prepare(
        "INSERT INTO transit_events (package_id, status)
        VALUES (?, ?)"
    );

    $event->bind_param("is", $packageId, $status);
    $event->execute();

    $conn->commit();

    echo json_encode([
        "success" => true,
        "id" => $packageId
    ]);

} catch (mysqli_sql_exception $e) {
    $conn->rollback();

    if ($e->getCode() === 1062) {
        http_response_code(409);
        echo json_encode([
            "error" => "Package $tracking is already checked in"
        ]);
    } else {
        http_response_code(500);
        echo json_encode([
            "error" => "Could not save package"
        ]);
    }
}