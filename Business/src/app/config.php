<?php

$container->set('config', function () {
    return (object) [
        'api_data' => rtrim($_ENV['API_DATA'], '/'),
        'timeout'  => (float) ($_ENV['API_TIMEOUT'] ?? 5),
        'key'          => $_ENV['KEY'],
        'key_refresh'  => $_ENV['KEY_REFRESH'],
        'jwt_ttl'      => (int) ($_ENV['JWT_EXPIRA'] ?? 3600),
        'refresh_dias' => (int) ($_ENV['REFRESH_DIAS'] ?? 7),
        'max_entradas' => (int) ($_ENV['MAX_ENTRADAS_COMPRA'] ?? 6)
    ];
});

$container->set(\App\Services\DataService::class, function ($c) {
    return new \App\Services\DataService($c->get('config'));
});