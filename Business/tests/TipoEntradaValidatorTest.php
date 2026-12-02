<?php

declare(strict_types=1);

use App\Validators\TipoEntradaValidator;
use PHPUnit\Framework\TestCase;

// RN-04 precio y cupo no negativos
final class TipoEntradaValidatorTest extends TestCase {

    public function testEntradaGratisEsValida(): void {
        $errores = (new TipoEntradaValidator())->validate(['nombre' => 'Libre', 'precio' => 0, 'cupo' => 100]);
        $this->assertSame([], $errores);
    }

    public function testPrecioNegativoEsRechazado(): void {
        $errores = (new TipoEntradaValidator())->validate(['nombre' => 'VIP', 'precio' => -1, 'cupo' => 10]);
        $this->assertArrayHasKey('precio', $errores);
    }

    public function testCupoConDecimalesEsRechazado(): void {
        $errores = (new TipoEntradaValidator())->validate(['nombre' => 'VIP', 'precio' => 5000, 'cupo' => 10.5]);
        $this->assertArrayHasKey('cupo', $errores);
    }
}