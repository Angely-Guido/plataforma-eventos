<?php

declare(strict_types=1);

use App\Validators\UsuarioValidator;
use PHPUnit\Framework\TestCase;

final class UsuarioValidatorTest extends TestCase {

    private function datos(array $cambios = []): array {
        return array_merge([
            'nombre'     => 'Laura',
            'apellidos'  => 'Mora Vega',
            'correo'     => 'laura@example.com',
            'contrasena' => 'Prueba2026',
            'id_rol'     => 3,
        ], $cambios);
    }

    private function validar(array $cambios = [], bool $esNuevo = true): array {
        return (new UsuarioValidator())->validate($this->datos($cambios), $esNuevo);
    }

    public function testUsuarioNuevoValidoNoTieneErrores(): void {
        $this->assertSame([], $this->validar());
    }

    public function testCorreoSinFormatoEsRechazado(): void {
        $this->assertArrayHasKey('correo', $this->validar(['correo' => 'laura.example.com']));
    }

    public function testContrasenaSinMayusculaNiNumeroEsRechazada(): void {
        $this->assertArrayHasKey('contrasena', $this->validar(['contrasena' => 'solominusculas']));
    }

    public function testRolClienteEsRechazado(): void {
        $this->assertArrayHasKey('id_rol', $this->validar(['id_rol' => 4]));
    }

    public function testAlEditarNoSePidenContrasenaNiRol(): void {
        $errores = $this->validar(['contrasena' => null, 'id_rol' => null], false);
        $this->assertSame([], $errores);
    }
}