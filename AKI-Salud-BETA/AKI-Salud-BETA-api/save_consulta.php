<?php
require 'config.php';

$data = json_decode(file_get_contents('php://input'), true);
if (!$data) { http_response_code(400); echo json_encode(['error'=>'missing json']); exit; }

$user_id = intval($data['user_id'] ?? ($_SESSION['user_id'] ?? 0));
$texto = $data['texto'] ?? null;
$resumen = $data['resumen'] ?? null;

if (!$user_id || !$texto) { http_response_code(400); echo json_encode(['error'=>'user/text required']); exit; }

$stmt = $pdo->prepare('INSERT INTO consultas (user_id, texto, resumen) VALUES (?, ?, ?)');
$stmt->execute([$user_id, $texto, $resumen]);

echo json_encode(['ok'=>true,'id'=>$pdo->lastInsertId()]);
?>
