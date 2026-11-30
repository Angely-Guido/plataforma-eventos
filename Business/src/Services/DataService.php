<?php

declare(strict_types=1);

namespace App\Services;

use GuzzleHttp\Client;
use Psr\Http\Message\ResponseInterface;

final class DataService {
    private Client $client;

    public function __construct(object $config) {
        $this->client = new Client([
            'base_uri'        => $config->api_data . '/',
            'timeout'         => $config->timeout,
            'connect_timeout' => $config->timeout,
            'http_errors'     => false,
            'headers'         => ['Accept' => 'application/json'],
        ]);
    }

    public function get(string $path, array $query = []): ResponseInterface {
        return $this->client->request('GET', ltrim($path, '/'), ['query' => $query]);
    }

    public function post(string $path, array $body = []): ResponseInterface {
        return $this->client->request('POST', ltrim($path, '/'), ['json' => $body]);
    }

    public function put(string $path, array $body = []): ResponseInterface {
        return $this->client->request('PUT', ltrim($path, '/'), ['json' => $body]);
    }

    public function patch(string $path, array $body = []): ResponseInterface {
        return $this->client->request('PATCH', ltrim($path, '/'), ['json' => $body]);
    }

    public function delete(string $path): ResponseInterface {
        return $this->client->request('DELETE', ltrim($path, '/'));
    }
}