<?php

declare(strict_types=1);

namespace App\controllers;

use App\Services\DataService;
use App\Validators\UsuarioValidator;
use Psr\Container\ContainerInterface;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use App\Validators\ContrasenaValidator;

final class Usuario
{
    public function __construct(private ContainerInterface $container) {}

    public function listar(Request $request, Response $response): Response
    {
        $params = $request->getQueryParams();

        $upstream = $this->datos()->get('usuarios', [
            'pagina' => $params['pagina'] ?? 1,
            'limite' => $params['limite'] ?? 10,
        ]);

        return $this->reenviar($response, $upstream);
    }

    public function obtener(Request $request, Response $response, array $args): Response
    {
        $upstream = $this->datos()->get('usuarios/' . $args['id']);

        return $this->reenviar($response, $upstream);
    }

    public function crear(Request $request, Response $response): Response
    {
        $datos = (array) $request->getParsedBody();

        $errores = (new UsuarioValidator())->validate($datos, true);
        if ($errores !== []) {
            return $this->invalido($response, $errores);
        }

        $upstream = $this->datos()->post('usuarios', [
            'nombre'     => $datos['nombre'],
            'apellidos'  => $datos['apellidos'],
            'correo'     => $datos['correo'],
            'contrasena' => $datos['contrasena'],
            'id_rol'     => $datos['id_rol'],
        ]);

        return $this->reenviar($response, $upstream);
    }

    public function actualizar(Request $request, Response $response, array $args): Response
    {
        $datos = (array) $request->getParsedBody();

        $errores = (new UsuarioValidator())->validate($datos, false);
        if ($errores !== []) {
            return $this->invalido($response, $errores);
        }

        $upstream = $this->datos()->put('usuarios/' . $args['id'], [
            'nombre'    => $datos['nombre'],
            'apellidos' => $datos['apellidos'],
            'correo'    => $datos['correo'],
        ]);

        return $this->reenviar($response, $upstream);
    }

    public function cambiarEstado(Request $request, Response $response, array $args): Response
    {
        $datos = (array) $request->getParsedBody();

        $activo = $datos['activo'] ?? null;
        if (!is_bool($activo)) {
            return $this->invalido($response, ['activo' => 'El campo activo debe ser true o false.']);
        }

        $token = (array) $request->getAttribute('token');
        if (!$activo && (int) ($token['sub'] ?? 0) === (int) $args['id']) {
            return $this->json($response, ['ok' => false, 'error' => 'No puede desactivar su propio usuario.'], 409);
        }

        $upstream = $this->datos()->patch('usuarios/' . $args['id'] . '/estado', ['activo' => $activo]);

        return $this->reenviar($response, $upstream);
    }

        public function cambiarContrasena(Request $request, Response $response): Response
    {
        $datos = (array) $request->getParsedBody();

        $errores = (new ContrasenaValidator())->validarCambio($datos);
        if ($errores !== []) {
            return $this->invalido($response, $errores);
        }

        $token = (array) $request->getAttribute('token');
        $upstream = $this->datos()->patch('usuarios/' . (int) ($token['sub'] ?? 0) . '/contrasena', [
            'actual' => $datos['actual'],
            'nueva'  => $datos['nueva'],
        ]);

        return $this->reenviar($response, $upstream);
    }

    public function restablecerContrasena(Request $request, Response $response, array $args): Response
    {
        $datos = (array) $request->getParsedBody();

        $errores = (new ContrasenaValidator())->validarRestablecer($datos);
        if ($errores !== []) {
            return $this->invalido($response, $errores);
        }

        $token = (array) $request->getAttribute('token');
        if ((int) ($token['sub'] ?? 0) === (int) $args['id']) {
            return $this->json($response, ['ok' => false,
                'error' => 'Para su propia contraseña use la opción Cambiar contraseña.'], 409);
        }

        $upstream = $this->datos()->patch('usuarios/' . $args['id'] . '/contrasena/restablecer', [
            'nueva' => $datos['nueva'],
        ]);

        return $this->reenviar($response, $upstream);
    }

    private function datos(): DataService
    {
        return $this->container->get(DataService::class);
    }

    private function reenviar(Response $response, Response $upstream): Response
    {
        $response->getBody()->write((string) $upstream->getBody());

        return $response
            ->withHeader('Content-Type', 'application/json; charset=utf-8')
            ->withStatus($upstream->getStatusCode());
    }

    private function invalido(Response $response, array $errores): Response
    {
        return $this->json($response, ['ok' => false, 'error' => 'Datos inválidos.', 'errores' => $errores], 422);
    }

    private function json(Response $response, array $payload, int $status): Response
    {
        $response->getBody()->write(json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));

        return $response->withHeader('Content-Type', 'application/json; charset=utf-8')->withStatus($status);
    }
}
