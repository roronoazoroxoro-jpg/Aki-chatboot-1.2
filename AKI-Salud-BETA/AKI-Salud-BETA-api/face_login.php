<?php
require 'config.php';

$input = json_decode(file_get_contents('php://input'), true);
if (!$input || !isset($input['descriptor'])) { http_response_code(400); echo json_encode(['error'=>'missing descriptor']); exit; }

$probe = $input['descriptor'];
if (!is_array($probe)) { http_response_code(400); echo json_encode(['error'=>'invalid descriptor']); exit; }

$threshold = 0.6;
$best = null; $bestDist = PHP_FLOAT_MAX;

$stmt = $pdo->query('SELECT v.id, v.user_id, v.descriptor, u.nombre, u.email FROM verificaciones v JOIN users u ON v.user_id = u.id');
while ($row = $stmt->fetch()) {
    $desc = json_decode($row['descriptor'], true);
    if (!is_array($desc) || count($desc) !== count($probe)) continue;
    $sum = 0.0;
    for ($i=0;$i<count($desc);$i++) {
        $d = floatval($desc[$i]) - floatval($probe[$i]);
        $sum += $d * $d;
    }
    $dist = sqrt($sum);
    if ($dist < $bestDist) { $bestDist = $dist; $best = $row; }
}

if ($best && $bestDist <= $threshold) {
    // Login as matched user
    $_SESSION['user_id'] = $best['user_id'];
    echo json_encode(['ok'=>true,'user'=>['id'=>$best['user_id'],'nombre'=>$best['nombre'],'email'=>$best['email'],'distance'=>$bestDist]]);
} else {
    echo json_encode(['ok'=>false,'message'=>'No se encontró coincidencia','distance'=>$bestDist]);
}
?>
