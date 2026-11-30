<?php

$container->set('config', function () {
    return (object) [
        'api_data' => rtrim($_ENV['API_DATA'], '/'),
        'timeout'  => (float) ($_ENV['API_TIMEOUT'] ?? 5),
    ];
});

$container->set(\App\Services\DataService::class, function ($c) {
    return new \App\Services\DataService($c->get('config'));
});