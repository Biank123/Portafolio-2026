<?php
if (realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    http_response_code(404);
    exit;
}

return [
    // https://tudominio.cl sin barra al final. Vacío hasta comprar el dominio.
    'site_url' => '',
    'mail_to' => 'biancadepetris1998@gmail.com',
    // Correo del propio dominio, por ejemplo contacto@tudominio.cl.
    'mail_from' => '',
    // ID de Google Analytics 4 (G-XXXXXXXX). Vacío = no se carga analítica.
    'analytics_id' => '',
];
