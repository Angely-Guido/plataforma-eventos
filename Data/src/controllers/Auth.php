<?php

declare(strict_types=1);

namespace App\controllers;

use App\Models\Rol;
use App\Models\Usuario;
use Illuminate\Database\QueryException;
use Psr\Container\ContainerInterface;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class Auth
{
    public function __construct(private ContainerInterface $container) {}

    public function credenciales(Request $request, Response $response): Response {
        $this->container->get('eloquent');
        $datos = (array) $request->getParsedBody();
        $correo = trim((string) ($datos['correo'] ?? ''));
        $contrasena = (string) ($datos['contrasena'] ?? '');

        $usuario = Usuario::with('rol')->where('correo', $correo)->first();

        if ($usuario === null || !password_verify($contrasena, $usuario->hash_contrasena)) {
            return $this->json($response, ['ok' => false, 'error' => 'Correo o contraseña incorrectos.'], 401);
        }
        if (!$usuario->activo) {
            return $this->json($response, ['ok' => false, 'error' => 'El usuario está desactivado.'], 403);
        }

        return $this->json($response, ['ok' => true, 'data' => $this->datosUsuario($usuario)], 200);
    }

    public function registrar(Request $request, Response $response): Response {
        $this->container->get('eloquent');
        $datos = (array) $request->getParsedBody();

        $idRol = Rol::query()->where('nombre', 'Cliente')->value('id_rol');
        if ($idRol === null) {
            throw new \RuntimeException('El rol Cliente no está configurado.');
        }

        $usuario = new Usuario([
            'nombre'          => trim((string) ($datos['nombre'] ?? '')),
            'apellidos'       => trim((string) ($datos['apellidos'] ?? '')),
            'correo'          => trim((string) ($datos['correo'] ?? '')),
            'hash_contrasena' => password_hash((string) ($datos['contrasena'] ?? ''), PASSWORD_DEFAULT),
        ]);
        $usuario->id_rol = $idRol;
        $usuario->activo = true;

        try {
            $usuario->save();
        } catch (QueryException $e) {
            if ((int) ($e->errorInfo[1] ?? 0) === 1062) {
                return $this->json($response, ['ok' => false, 'error' => 'El correo ya está registrado.'], 409);
            }
            throw $e;
        }

        $usuario->load('rol');

        return $this->json($response, ['ok' => true, 'data' => $this->datosUsuario($usuario)], 201);
    }

    public function guardarRefresh(Request $request, Response $response, array $args): Response {
        $this->container->get('eloquent');
        $datos = (array) $request->getParsedBody();

        $usuario = Usuario::find((int) $args['id']);
        if ($usuario === null) {
            return $this->json($response, ['ok' => false, 'error' => 'Usuario no encontrado.'], 404);
        }

        $token = $datos['refresh_token'] ?? null;
        $usuario->refresh_token = ($token === null || $token === '') ? null : (string) $token;
        $usuario->save();

        return $this->json($response, ['ok' => true, 'data' => null], 200);
    }

    public function verificarRefresh(Request $request, Response $response, array $args): Response {
        $this->container->get('eloquent');
        $datos = (array) $request->getParsedBody();
        $token = (string) ($datos['refresh_token'] ?? '');

        $usuario = $token === '' ? null : Usuario::with('rol')
            ->where('id_usuario', (int) $args['id'])
            ->where('refresh_token', $token)
            ->where('activo', true)
            ->first();

        if ($usuario === null) {
            return $this->json($response, ['ok' => false, 'error' => 'Sesión no válida.'], 401);
        }

        return $this->json($response, ['ok' => true, 'data' => $this->datosUsuario($usuario)], 200);
    }

    private function datosUsuario(Usuario $usuario): array {
        return [
            'id_usuario' => $usuario->id_usuario,
            'nombre'     => $usuario->nombre,
            'apellidos'  => $usuario->apellidos,
            'correo'     => $usuario->correo,
            'id_rol'     => $usuario->id_rol,
            'rol'        => $usuario->rol->nombre,
        ];
    }

    private function json(Response $response, array $payload, int $status): Response {
        $response->getBody()->write(json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));

        return $response->withHeader('Content-Type', 'application/json; charset=utf-8')->withStatus($status);
    }
}