<?php
require 'config.php';

// seguridad: limitar tamaño de imagen aprox 2.5MB en base64 (aprox 1.8MB binario)
$input = json_decode(file_get_contents('php://input'), true);
if (!$input) { http_response_code(400); echo json_encode(['error'=>'missing json']); exit; }

$user_id = intval($input['user_id'] ?? ($_SESSION['user_id'] ?? 0));
$img_b64 = $input['image_base64'] ?? null;
$descriptor = $input['descriptor'] ?? null;

if (!$user_id) { http_response_code(400); echo json_encode(['error'=>'user required']); exit; }

$path_db = null;
if ($img_b64) {
    // comprobar longitud
    if (strlen($img_b64) > 2600000) { // ~2.6MB base64
        http_response_code(400);
        echo json_encode(['error'=>'image too large']);
        exit;
    }
    $data = explode(',', $img_b64);
    $bin = base64_decode(end($data));
    // comprobar tipo mime básico (JPEG/PNG)
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mime = finfo_buffer($finfo, $bin);
    finfo_close($finfo);
    if (!in_array($mime, ['image/jpeg','image/png'])) {
        http_response_code(400); echo json_encode(['error'=>'invalid image type']); exit;
    }
    $dir = __DIR__ . '/uploads/faces/' . $user_id;
    if (!is_dir($dir)) mkdir($dir, 0755, true);
    $filename = $dir . '/' . time() . '_' . bin2hex(random_bytes(6)) . ($mime === 'image/png' ? '.png' : '.jpg');
    file_put_contents($filename, $bin);
    $path_db = 'uploads/faces/' . $user_id . '/' . basename($filename);
}

$stmt = $pdo->prepare('INSERT INTO verificaciones (user_id, face_image_path, descriptor, verificado) VALUES (?, ?, ?, 1)');
$stmt->execute([$user_id, $path_db, json_encode($descriptor)]);

echo json_encode(['ok'=>true]);
?>
