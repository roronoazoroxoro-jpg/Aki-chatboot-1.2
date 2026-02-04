<?php
require 'config.php';
header('Content-Type: application/json');
// Simple listing for admin
$stmt = $pdo->query('SELECT v.id, v.user_id, v.face_image_path, v.verificado, v.created_at, u.nombre, u.email FROM verificaciones v LEFT JOIN users u ON v.user_id = u.id ORDER BY v.created_at DESC');
$rows = $stmt->fetchAll();
echo json_encode(['ok'=>true,'data'=>$rows]);
?>
