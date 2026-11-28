<?php
header('Content-Type: text/plain; charset=utf-8');

$config = require __DIR__ . '/config.php';
$text = file_get_contents(__DIR__ . '/robots.txt');
$site = rtrim((string) ($config['site_url'] ?? ''), '/');

if (preg_match('#^https://[A-Za-z0-9.-]+(?::\d+)?$#', $site)) {
    $text = preg_replace('/^# Sitemap:.*\R/m', '', $text);
    $text = rtrim($text) . "\n\nSitemap: {$site}/sitemap.xml\n";
}

echo $text;
