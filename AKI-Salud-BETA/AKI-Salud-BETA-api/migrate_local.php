<?php
require 'config.php';
// Endpoint para migrar datos enviados desde localStorage
// Recibe JSON: { usuarios: [...], consultas: {...}, verificaciones: {...} }
header('Content-Type: application/json');
$input = json_decode(file_get_contents('php://input'), true);
if (!$input) { http_response_code(400); echo json_encode(['error'=>'missing json']); exit; }

$usuarios = $input['usuarios'] ?? [];
$consultas = $input['consultas'] ?? [];
$verificaciones = $input['verificaciones'] ?? [];

$pdo->beginTransaction();
try {
    // Usuarios
    $insertUser = $pdo->prepare('INSERT INTO users (id,nombre,dni,email,password,telefono,edad,created_at) VALUES (?,?,?,?,?,?,?,?)');
    foreach ($usuarios as $u) {
        // Evitar duplicados por email
        $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ?');
        $stmt->execute([$u['email']]);
        if ($stmt->fetch()) continue;
        $id = intval($u['id']) ?: null;
        $hash = isset($u['password']) ? password_hash(base64_decode($u['password']), PASSWORD_DEFAULT) : password_hash('changeme', PASSWORD_DEFAULT);
        $insertUser->execute([$id, $u['nombre'] ?? null, $u['dni'] ?? null, $u['email'] ?? null, $hash, $u['telefono'] ?? null, intval($u['edad'] ?? 0), $u['fechaRegistro'] ?? date('Y-m-d H:i:s')]);
    }

    // Consultas: si vienen como array (por usuario) o lista
    $insertConsulta = $pdo->prepare('INSERT INTO consultas (user_id, texto, resumen, created_at) VALUES (?, ?, ?, ?)');
    if (is_array($consultas)) {
        foreach ($consultas as $c) {
            if (isset($c['user_id']) && isset($c['texto'])) {
                $insertConsulta->execute([intval($c['user_id']), $c['texto'], $c['resumen'] ?? null, $c['created_at'] ?? date('Y-m-d H:i:s')]);
            }
        }
    }

    // Verificaciones
    $insertVer = $pdo->prepare('INSERT INTO verificaciones (user_id, face_image_path, descriptor, verificado, created_at) VALUES (?, ?, ?, ?, ?)');
    foreach ($verificaciones as $uid => $v) {
        // Skip if no descriptor
        if (empty($v['faceDescriptor'])) continue;
        // Save image if present (base64)
        $path_db = null;
        if (!empty($v['faceImage'])) {
            $data = explode(',', $v['faceImage']);
            $bin = base64_decode(end($data));
            $dir = __DIR__ . '/uploads/faces/' . $uid;
            if (!is_dir($dir)) mkdir($dir, 0755, true);
            $filename = $dir . '/' . time() . '_' . rand(1000,9999) . '.jpg';
            file_put_contents($filename, $bin);
            $path_db = 'uploads/faces/' . $uid . '/' . basename($filename);
        }
        $insertVer->execute([intval($uid), $path_db, json_encode($v['faceDescriptor']), $v['verificado'] ? 1 : 0, $v['fecha'] ?? date('Y-m-d H:i:s')]);
    }

    $pdo->commit();
    echo json_encode(['ok'=>true]);
} catch (Exception $e) {
    $pdo->rollBack();
    http_response_code(500);
    echo json_encode(['error'=>'migration failed','detail'=>$e->getMessage()]);
}
?>
