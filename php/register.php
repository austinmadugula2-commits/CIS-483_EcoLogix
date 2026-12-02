<?php
header("Content-Type: application/json");
require_once "db.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
http_response_code(405);
echo json_encode(["error" => "Use POST"]);
exit;
}

$name     = trim($_POST["name"] ?? "");
$email    = trim($_POST["email"] ?? "");
$password = $_POST["password"] ?? "";
$role     = $_POST["role"] ?? "";
$roles    = ["Operator", "Courier", "Student", "Faculty", "Staff"];

if ($name === "" || !filter_var($email, FILTER_VALIDATE_EMAIL)
|| strlen($password) < 6 || !in_array($role, $roles, true)) {
http_response_code(400);
echo json_encode(["error" => "Please fill in every field with valid values"]);
exit;
}

// Never store the plain password: password_hash uses bcrypt
$hash = password_hash($password, PASSWORD_DEFAULT);

$stmt = $conn->prepare(
"INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)"
);
$stmt->bind_param("ssss", $name, $email, $hash, $role);

if (!$stmt->execute()) {
if ($stmt->errno === 1062) {
http_response_code(409);
echo json_encode(["error" => "An account with that email already exists"]);
} else {
http_response_code(500);
echo json_encode(["error" => "Could not create account"]);
}
exit;
}

echo json_encode(["success" => true]);
