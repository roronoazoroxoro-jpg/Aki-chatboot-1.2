<?php
require 'config.php';

$data = json_decode(file_get_contents('php://input'), true);
if (!$data) { http_response_code(400); echo json_encode(['error'=>'missing json']); exit; }

$nombre = $data['nombre'] ?? null;
$dni = $data['dni'] ?? null;
$email = $data['email'] ?? null;
$telefono = $data['telefono'] ?? null;
$password = $data['password'] ?? null;
$edad = intval($data['edad'] ?? 0);

if (!$email || !$password) { http_response_code(400); echo json_encode(['error'=>'email/password required']); exit; }

// verificar existencia
$stmt = $pdo->prepare('SELECT id FROM users WHERE email = ?');
$stmt->execute([$email]);
if ($stmt->fetch()) { echo json_encode(['ok'=>false,'message'=>'Email ya registrado']); exit; }

$hash = password_hash($password, PASSWORD_DEFAULT);
$stmt = $pdo->prepare('INSERT INTO users (nombre,dni,email,password,telefono,edad) VALUES (?,?,?,?,?,?)');
$stmt->execute([$nombre,$dni,$email,$hash,$telefono,$edad]);
$user_id = $pdo->lastInsertId();

// iniciar sesión
$_SESSION['user_id'] = $user_id;

echo json_encode(['ok'=>true,'user'=>['id'=>$user_id,'nombre'=>$nombre,'email'=>$email]]);
?>
