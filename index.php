<?php
$config = require __DIR__ . '/config.php';
$html = file_get_contents(__DIR__ . '/index.html');

$site = rtrim((string) ($config['site_url'] ?? ''), '/');
$canonical = '';
if (preg_match('#^https://[A-Za-z0-9.-]+(?::\d+)?$#', $site)) {
    $url = htmlspecialchars($site . '/', ENT_QUOTES, 'UTF-8');
    $canonical = '<link rel="canonical" href="' . $url . '">' . "\n  "
        . '<meta property="og:url" content="' . $url . '">';
}
$html = str_replace('<!--CANONICAL-->', $canonical, $html);

$ga = strtoupper((string) ($config['analytics_id'] ?? ''));
$analytics = '';
if (preg_match('/^G-[A-Z0-9]+$/', $ga)) {
    $analytics = '<script>window.GA_ID="' . $ga . '";</script>';
}
$html = str_replace('<!--ANALYTICS-->', $analytics, $html);

echo $html;
