<?php
session_start();
header("Content-Type: application/json");
require_once "db.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
http_response_code(405);
echo json_encode(["error" => "Use POST"]);
exit;
}

$email    = trim($_POST["email"] ?? "");
$password = $_POST["password"] ?? "";

$stmt = $conn->prepare("SELECT id, full_name, password_hash, role FROM users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$user = $stmt->get_result()->fetch_assoc();

// Same message for a wrong email or a wrong password, so attackers can't tell which
if (!$user || !password_verify($password, $user["password_hash"])) {
http_response_code(401);
echo json_encode(["error" => "Incorrect email or password"]);
exit;
}

// New session id after login prevents session fixation
session_regenerate_id(true);
$_SESSION["user_id"] = $user["id"];
$_SESSION["name"]    = $user["full_name"];
$_SESSION["role"]    = $user["role"];

// Send each role to its own portal
$portals = [
"Operator" => "operator.html",
"Courier"  => "courier.html"
];
$redirect = $portals[$user["role"]] ?? "enduser.html";

echo json_encode([
"success"  => true,
"name"     => $user["full_name"],
"role"     => $user["role"],
"redirect" => $redirect
]);
