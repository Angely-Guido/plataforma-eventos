<?php

declare(strict_types=1);

use App\Validators\ContrasenaValidator;
use PHPUnit\Framework\TestCase;

final class ContrasenaValidatorTest extends TestCase {

    private function cambio(array $cambios = []): array {
        return (new ContrasenaValidator())->validarCambio(array_merge([
            'actual'       => '1234',
            'nueva'        => 'Nueva2026',
            'confirmacion' => 'Nueva2026',
        ], $cambios));
    }

    public function testCambioValidoNoTieneErrores(): void {
        $this->assertSame([], $this->cambio());
    }

    public function testConfirmacionDistintaEsRechazada(): void {
        $this->assertArrayHasKey('confirmacion', $this->cambio(['confirmacion' => 'Otra2026']));
    }

    public function testNuevaIgualALaActualEsRechazada(): void {
        $this->assertArrayHasKey('nueva', $this->cambio(['actual' => 'Nueva2026']));
    }

    public function testRestablecerSinMayusculaEsRechazado(): void {
        $this->assertArrayHasKey('nueva', (new ContrasenaValidator())->validarRestablecer(['nueva' => 'temporal2026']));
    }
}