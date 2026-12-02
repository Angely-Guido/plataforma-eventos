<?php

declare(strict_types=1);

namespace App\controllers;

use App\Models\Rol;
use App\Models\Usuario as UsuarioModel;
use Illuminate\Database\QueryException;
use Psr\Container\ContainerInterface;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class Usuario {
    public function __construct(private ContainerInterface $container) {}

    public function listar(Request $request, Response $response): Response
    {
        $this->container->get('eloquent');
        $params = $request->getQueryParams();
        $pagina = max(1, (int) ($params['pagina'] ?? 1));
        $limite = min(100, max(1, (int) ($params['limite'] ?? 10)));

        $total = UsuarioModel::query()->count();
        $items = UsuarioModel::with('rol')
            ->orderBy('id_usuario')
            ->offset(($pagina - 1) * $limite)
            ->limit($limite)
            ->get()
            ->map(fn(UsuarioModel $usuario) => $this->datosUsuario($usuario))
            ->all();

        return $this->json($response, ['ok' => true, 'data' => [
            'items'  => $items,
            'total'  => $total,
            'pagina' => $pagina,
            'limite' => $limite,
        ]], 200);
    }

    public function obtener(Request $request, Response $response, array $args): Response
    {
        $this->container->get('eloquent');

        $usuario = UsuarioModel::with('rol')->find((int) $args['id']);
        if ($usuario === null) {
            return $this->noEncontrado($response);
        }

        return $this->json($response, ['ok' => true, 'data' => $this->datosUsuario($usuario)], 200);
    }

    public function crear(Request $request, Response $response): Response
    {
        $this->container->get('eloquent');
        $datos = (array) $request->getParsedBody();

        $rol = Rol::query()
            ->whereIn('nombre', ['Organizador', 'Ayudante'])
            ->find((int) ($datos['id_rol'] ?? 0));
        if ($rol === null) {
            return $this->json($response, ['ok' => false, 'error' => 'Solo se pueden crear organizadores o ayudantes.'], 422);
        }

        $usuario = new UsuarioModel([
            'nombre'          => trim((string) ($datos['nombre'] ?? '')),
            'apellidos'       => trim((string) ($datos['apellidos'] ?? '')),
            'correo'          => trim((string) ($datos['correo'] ?? '')),
            'hash_contrasena' => password_hash((string) ($datos['contrasena'] ?? ''), PASSWORD_DEFAULT),
        ]);
        $usuario->id_rol = $rol->id_rol;
        $usuario->activo = true;

        return $this->guardar($response, $usuario, 201);
    }

    public function actualizar(Request $request, Response $response, array $args): Response
    {
        $this->container->get('eloquent');
        $datos = (array) $request->getParsedBody();

        $usuario = UsuarioModel::find((int) $args['id']);
        if ($usuario === null) {
            return $this->noEncontrado($response);
        }

        $usuario->nombre = trim((string) ($datos['nombre'] ?? ''));
        $usuario->apellidos = trim((string) ($datos['apellidos'] ?? ''));
        $usuario->correo = trim((string) ($datos['correo'] ?? ''));

        return $this->guardar($response, $usuario, 200);
    }

    public function cambiarEstado(Request $request, Response $response, array $args): Response
    {
        $this->container->get('eloquent');
        $datos = (array) $request->getParsedBody();

        $activo = $datos['activo'] ?? null;
        if (!is_bool($activo)) {
            return $this->json($response, ['ok' => false, 'error' => 'El campo activo debe ser true o false.'], 422);
        }

        $usuario = UsuarioModel::find((int) $args['id']);
        if ($usuario === null) {
            return $this->noEncontrado($response);
        }

        $usuario->activo = $activo;
        if (!$activo) {
            $usuario->refresh_token = null;
        }

        return $this->guardar($response, $usuario, 200);
    }

    public function cambiarContrasena(Request $request, Response $response, array $args): Response
    {
        $this->container->get('eloquent');
        $datos = (array) $request->getParsedBody();

        $usuario = UsuarioModel::find((int) $args['id']);
        if ($usuario === null) {
            return $this->noEncontrado($response);
        }
        if (!password_verify((string) ($datos['actual'] ?? ''), (string) $usuario->hash_contrasena)) {
            return $this->json($response, ['ok' => false, 'error' => 'Datos inválidos.',
                'errores' => ['actual' => 'La contraseña actual no es correcta.']], 422);
        }

        $usuario->hash_contrasena = password_hash((string) $datos['nueva'], PASSWORD_DEFAULT);
        $usuario->save();

        return $this->json($response, ['ok' => true, 'data' => null], 200);
    }

    public function restablecerContrasena(Request $request, Response $response, array $args): Response {
        $this->container->get('eloquent');
        $datos = (array) $request->getParsedBody();

        $usuario = UsuarioModel::find((int) $args['id']);
        if ($usuario === null) {
            return $this->noEncontrado($response);
        }

        $usuario->hash_contrasena = password_hash((string) ($datos['nueva'] ?? ''), PASSWORD_DEFAULT);
        $usuario->refresh_token = null;
        $usuario->save();

        return $this->json($response, ['ok' => true, 'data' => null], 200);
    }

    private function guardar(Response $response, UsuarioModel $usuario, int $status): Response
    {
        try {
            $usuario->save();
        } catch (QueryException $e) {
            if ((int) ($e->errorInfo[1] ?? 0) === 1062) {
                return $this->json($response, ['ok' => false, 'error' => 'El correo ya está registrado.'], 409);
            }
            throw $e;
        }

        $usuario->load('rol');

        return $this->json($response, ['ok' => true, 'data' => $this->datosUsuario($usuario)], $status);
    }

    private function datosUsuario(UsuarioModel $usuario): array
    {
        return [
            'id_usuario' => $usuario->id_usuario,
            'nombre'     => $usuario->nombre,
            'apellidos'  => $usuario->apellidos,
            'correo'     => $usuario->correo,
            'id_rol'     => $usuario->id_rol,
            'rol'        => $usuario->rol->nombre,
            'activo'     => $usuario->activo,
        ];
    }

    private function noEncontrado(Response $response): Response
    {
        return $this->json($response, ['ok' => false, 'error' => 'Usuario no encontrado.'], 404);
    }

    private function json(Response $response, array $payload, int $status): Response
    {
        $response->getBody()->write(json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));

        return $response->withHeader('Content-Type', 'application/json; charset=utf-8')->withStatus($status);
    }
}
