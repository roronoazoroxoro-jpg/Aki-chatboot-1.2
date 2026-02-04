<?php
require 'config.php';
header('Content-Type: application/json');
$input = json_decode(file_get_contents('php://input'), true);
if (!$input || !isset($input['id'])) { http_response_code(400); echo json_encode(['error'=>'missing id']); exit; }
$id = intval($input['id']);
$stmt = $pdo->prepare('SELECT face_image_path FROM verificaciones WHERE id = ?');
$stmt->execute([$id]);
$row = $stmt->fetch();
if ($row && $row['face_image_path']) {
    $file = __DIR__ . '/' . $row['face_image_path'];
    if (is_file($file)) @unlink($file);
}
$stmt = $pdo->prepare('DELETE FROM verificaciones WHERE id = ?');
$stmt->execute([$id]);
echo json_encode(['ok'=>true]);
?>
