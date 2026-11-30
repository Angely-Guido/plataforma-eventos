<?php

declare(strict_types=1);

namespace App\controllers;

use App\Services\DataService;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Psr\Container\ContainerInterface;

class Tokens
{
    public function __construct(protected ContainerInterface $container) {}

    protected function generarTokens(array $usuario): array {
        $config = $this->container->get('config');
        $ahora = time();

        $access = [
            'iss'    => 'plataforma-eventos',
            'iat'    => $ahora,
            'exp'    => $ahora + $config->jwt_ttl,
            'sub'    => (string) $usuario['id_usuario'],
            'nombre' => $usuario['nombre'],
            'id_rol' => $usuario['id_rol'],
            'rol'    => $usuario['rol'],
        ];

        $refresh = [
            'iss' => 'plataforma-eventos',
            'iat' => $ahora,
            'exp' => $ahora + $config->refresh_dias * 86400,
            'sub' => (string) $usuario['id_usuario'],
            'jti' => bin2hex(random_bytes(8)),
        ];

        return [
            'access_token'  => JWT::encode($access, $config->key, 'HS256'),
            'refresh_token' => JWT::encode($refresh, $config->key_refresh, 'HS256'),
        ];
    }

    protected function guardarRefresh(int $idUsuario, ?string $token): void {
        $this->container->get(DataService::class)
            ->put('auth/refresh/' . $idUsuario, ['refresh_token' => $token]);
    }

    protected function idDesdeRefresh(string $token): ?int {
        $config = $this->container->get('config');

        try {
            $datos = JWT::decode($token, new Key($config->key_refresh, 'HS256'));
        } catch (\Throwable) {
            return null;
        }

        return (int) $datos->sub;
    }
}