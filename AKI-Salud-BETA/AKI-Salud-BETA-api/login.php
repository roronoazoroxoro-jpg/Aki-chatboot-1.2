<?php
require 'config.php';

$data = json_decode(file_get_contents('php://input'), true);
if (!$data) { http_response_code(400); echo json_encode(['error'=>'missing json']); exit; }

$email = $data['email'] ?? null;
$password = $data['password'] ?? null;

if (!$email || !$password) { http_response_code(400); echo json_encode(['error'=>'email/password required']); exit; }

$stmt = $pdo->prepare('SELECT id,nombre,email,password FROM users WHERE email = ?');
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password'])) {
    echo json_encode(['ok'=>false,'message'=>'Credenciales inválidas']);
    exit;
}

// iniciar sesión
$_SESSION['user_id'] = $user['id'];

echo json_encode(['ok'=>true,'user'=>['id'=>$user['id'],'nombre'=>$user['nombre'],'email'=>$user['email']]]);
?>
