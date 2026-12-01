<?php

declare(strict_types=1);

use App\Validators\CompraValidator;
use PHPUnit\Framework\TestCase;

// RN-19 entre 1 y 6 entradas por compra
final class CompraValidatorTest extends TestCase {

    private function validar(mixed $cantidad): array {
        return (new CompraValidator(6))->validate(['id_tipo_entrada' => 5, 'cantidad' => $cantidad]);
    }

    public function testLimitesPermitidos(): void {
        $this->assertSame([], $this->validar(1));
        $this->assertSame([], $this->validar(6));
    }

    public function testCeroEsRechazado(): void {
        $this->assertArrayHasKey('cantidad', $this->validar(0));
    }

    public function testSieteEsRechazado(): void {
        $this->assertArrayHasKey('cantidad', $this->validar(7));
    }

    public function testCantidadComoTextoEsRechazada(): void {
        $this->assertArrayHasKey('cantidad', $this->validar('2'));
    }
}