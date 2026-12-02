<?php

declare(strict_types=1);

namespace App\controllers;

use App\Services\DataService;
use App\Validators\RegistroValidator;
use Psr\Container\ContainerInterface;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class Auth extends Tokens {
    public function __construct(ContainerInterface $container) {
        parent::__construct($container);
    }

    public function register(Request $request, Response $response): Response {
        $datos = (array) $request->getParsedBody();

        $errores = (new RegistroValidator())->validate($datos);
        if ($errores !== []) {
            return $this->json($response, ['ok' => false, 'error' => 'Datos inválidos.', 'errores' => $errores], 422);
        }

        $upstream = $this->container->get(DataService::class)->post('auth/registro', [
            'nombre'     => $datos['nombre'],
            'apellidos'  => $datos['apellidos'],
            'correo'     => $datos['correo'],
            'contrasena' => $datos['contrasena'],
        ]);

        return $this->json($response, $this->cuerpo($upstream), $upstream->getStatusCode());
    }

    public function login(Request $request, Response $response): Response {
        $datos = (array) $request->getParsedBody();
        $correo = trim((string) ($datos['correo'] ?? ''));
        $contrasena = (string) ($datos['contrasena'] ?? '');

        if ($correo === '' || $contrasena === '') {
            return $this->json($response, ['ok' => false, 'error' => 'El correo y la contraseña son obligatorios.'], 422);
        }

        $upstream = $this->container->get(DataService::class)->post('auth/credenciales', [
            'correo'     => $correo,
            'contrasena' => $contrasena,
        ]);

        if ($upstream->getStatusCode() !== 200) {
            return $this->json($response, $this->cuerpo($upstream), $upstream->getStatusCode());
        }

        return $this->json($response, $this->sesion($this->cuerpo($upstream)['data']), 200);
    }

    public function refresh(Request $request, Response $response): Response {
        $datos = (array) $request->getParsedBody();
        $token = (string) ($datos['refresh_token'] ?? '');

        $idUsuario = $token === '' ? null : $this->idDesdeRefresh($token);
        if ($idUsuario === null) {
            return $this->json($response, ['ok' => false, 'error' => 'Sesión no válida.'], 401);
        }

        $upstream = $this->container->get(DataService::class)
            ->post('auth/refresh/' . $idUsuario . '/verificar', ['refresh_token' => $token]);

        if ($upstream->getStatusCode() !== 200) {
            return $this->json($response, ['ok' => false, 'error' => 'Sesión no válida.'], 401);
        }

        return $this->json($response, $this->sesion($this->cuerpo($upstream)['data']), 200);
    }

    public function logout(Request $request, Response $response): Response {
        $token = (array) $request->getAttribute('token');
        $idUsuario = (int) ($token['sub'] ?? 0);

        $this->guardarRefresh($idUsuario, null);

        return $this->json($response, ['ok' => true, 'data' => null], 200);
    }

    private function sesion(array $usuario): array {
        $tokens = $this->generarTokens($usuario);
        $this->guardarRefresh($usuario['id_usuario'], $tokens['refresh_token']);

        return [
            'ok'   => true,
            'data' => [
                'access_token'  => $tokens['access_token'],
                'refresh_token' => $tokens['refresh_token'],
                'usuario'       => $usuario,
            ],
        ];
    }

    private function cuerpo($upstream): array {
        return json_decode((string) $upstream->getBody(), true) ?? ['ok' => false, 'error' => 'Respuesta inválida del servicio de datos.'];
    }

    private function json(Response $response, array $payload, int $status): Response {
        $response->getBody()->write(json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));

        return $response->withHeader('Content-Type', 'application/json; charset=utf-8')->withStatus($status);
    }
}