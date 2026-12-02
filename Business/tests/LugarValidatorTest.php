<?php

declare(strict_types=1);

use App\Validators\LugarValidator;
use PHPUnit\Framework\TestCase;

final class LugarValidatorTest extends TestCase {

    private function datos(array $cambios = []): array {
        return array_merge([
            'nombre'    => 'Centro de Convenciones',
            'direccion' => 'Limón centro',
            'capacidad' => 300,
        ], $cambios);
    }

    private function validar(array $cambios = []): array {
        return (new LugarValidator())->validate($this->datos($cambios));
    }

    public function testLugarValidoNoTieneErrores(): void {
        $this->assertSame([], $this->validar());
    }

    public function testDireccionVaciaEsRechazada(): void {
        $this->assertArrayHasKey('direccion', $this->validar(['direccion' => '']));
    }

    public function testCapacidadCeroEsRechazada(): void {
        $this->assertArrayHasKey('capacidad', $this->validar(['capacidad' => 0]));
    }

    public function testCapacidadComoTextoEsRechazada(): void {
        $this->assertArrayHasKey('capacidad', $this->validar(['capacidad' => '300']));
    }
}