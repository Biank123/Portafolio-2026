<?php
header('Content-Type: application/json; charset=utf-8');

$https = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
session_set_cookie_params([
    'httponly' => true,
    'samesite' => 'Lax',
    'secure' => $https,
    'path' => '/',
]);
session_start();

$config = require __DIR__ . '/config.php';

function reply(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function clean(string $value): string
{
    $value = str_replace(["\r", "\n", "%0a", "%0d", "%0A", "%0D"], '', $value);
    return trim($value);
}

if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['token'])) {
    $token = bin2hex(random_bytes(16));
    $_SESSION['contact_token'] = $token;
    reply(200, ['ok' => true, 'token' => $token]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    reply(405, ['ok' => false, 'error' => 'No pude enviar el mensaje.']);
}

$sentToken = (string) ($_POST['token'] ?? '');
$savedToken = (string) ($_SESSION['contact_token'] ?? '');
if ($savedToken === '' || $sentToken === '' || !hash_equals($savedToken, $sentToken)) {
    reply(403, ['ok' => false, 'error' => 'El envío se activa cuando el portafolio esté en el hosting del dominio.']);
}

if (trim((string) ($_POST['sitio'] ?? '')) !== '') {
    unset($_SESSION['contact_token']);
    reply(200, ['ok' => true]);
}

$started = (int) ($_POST['ts'] ?? 0);
$now = (int) round(microtime(true) * 1000);
if ($started < 1 || ($now - $started) < 2000 || $started > $now + 60000) {
    reply(400, ['ok' => false, 'error' => 'No pude enviar el mensaje. Espera un momento y vuelve a intentar.']);
}

$name = clean((string) ($_POST['nombre'] ?? ''));
$email = clean((string) ($_POST['correo'] ?? ''));
$message = trim((string) ($_POST['mensaje'] ?? ''));

if (!preg_match("/^[\\p{L}\\s'.-]{2,80}$/u", $name)) {
    reply(400, ['ok' => false, 'error' => 'El nombre solo acepta letras, espacios y guiones.']);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || !preg_match('/^[a-zA-Z0-9._+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/', $email)) {
    reply(400, ['ok' => false, 'error' => 'Revisa el correo.']);
}
if (!preg_match("/^[\\p{L}\\p{N}\\s.,;:¿?¡!'\"()\\-]{10,2000}$/u", $message)) {
    reply(400, ['ok' => false, 'error' => 'El mensaje solo acepta letras, números y puntuación simple.']);
}

$to = (string) ($config['mail_to'] ?? '');
$from = (string) ($config['mail_from'] ?? '');
if (!filter_var($to, FILTER_VALIDATE_EMAIL) || !filter_var($from, FILTER_VALIDATE_EMAIL)) {
    reply(503, ['ok' => false, 'error' => 'El formulario ya está armado. Falta el correo del dominio en config.php.']);
}

$ip = (string) ($_SERVER['REMOTE_ADDR'] ?? '');
$limitFile = __DIR__ . '/storage/mail-limit.json';
$bucket = hash('sha256', $ip . '|' . date('Y-m-d-H'));
$limits = [];
if (is_file($limitFile)) {
    $decoded = json_decode((string) file_get_contents($limitFile), true);
    if (is_array($decoded)) {
        $limits = $decoded;
    }
}
$hourAgo = time() - 3600;
foreach ($limits as $key => $row) {
    if (!is_array($row) || (int) ($row['at'] ?? 0) < $hourAgo) {
        unset($limits[$key]);
    }
}
$count = (int) ($limits[$bucket]['count'] ?? 0);
if ($count >= 5) {
    reply(429, ['ok' => false, 'error' => 'Llegaron varios mensajes seguidos. Prueba de nuevo más tarde.']);
}

$subject = 'Portafolio: mensaje de ' . $name;
$body = "Nombre: {$name}\nCorreo: {$email}\n\n{$message}\n";
$headers = implode("\r\n", [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'From: ' . $from,
    'Reply-To: ' . $email,
]);
$encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
$sent = mail($to, $encodedSubject, $body, $headers);

if (!$sent) {
    reply(500, ['ok' => false, 'error' => 'No pude enviar el mensaje. Inténtalo otra vez.']);
}

$limits[$bucket] = ['count' => $count + 1, 'at' => time()];
file_put_contents($limitFile, json_encode($limits), LOCK_EX);
unset($_SESSION['contact_token']);

reply(200, ['ok' => true]);
