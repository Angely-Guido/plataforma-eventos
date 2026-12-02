<?php

$container->set('config_bd', function () {
    return (object) [
        'host'     => $_ENV['DB_HOST'],
        'port'     => $_ENV['DB_PORT'] ?? '3306',
        'username' => $_ENV['DB_USER'],
        'password' => $_ENV['DB_PASSW'],
        'database' => $_ENV['DB_NAME'],
        'charset'  => 'utf8mb4',
    ];
});