<?php
header('Content-Type: application/xml; charset=utf-8');

$config = require __DIR__ . '/config.php';
$xml = file_get_contents(__DIR__ . '/sitemap.xml');
$site = rtrim((string) ($config['site_url'] ?? ''), '/');

if (preg_match('#^https://[A-Za-z0-9.-]+(?::\d+)?$#', $site)) {
    $xml = str_replace('https://tudominio.cl', $site, $xml);
}

echo $xml;
