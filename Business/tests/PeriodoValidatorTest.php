<?php

declare(strict_types=1);

use App\Validators\PeriodoValidator;
use PHPUnit\Framework\TestCase;

final class PeriodoValidatorTest extends TestCase {

    public function testSinFechasEsValido(): void {
        $this->assertSame([], (new PeriodoValidator())->validate([]));
    }

    public function testRangoCorrectoEsValido(): void {
        $errores = (new PeriodoValidator())->validate(['desde' => '2026-11-01', 'hasta' => '2026-11-30']);
        $this->assertSame([], $errores);
    }

    public function testFechaInexistenteEsRechazada(): void {
        $errores = (new PeriodoValidator())->validate(['desde' => '2026-02-30']);
        $this->assertArrayHasKey('desde', $errores);
    }

    public function testRangoAlRevesEsRechazado(): void {
        $errores = (new PeriodoValidator())->validate(['desde' => '2026-12-01', 'hasta' => '2026-11-01']);
        $this->assertArrayHasKey('hasta', $errores);
    }
}