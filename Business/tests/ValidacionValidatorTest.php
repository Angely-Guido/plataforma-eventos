<?php

declare(strict_types=1);

use App\Validators\ValidacionValidator;
use PHPUnit\Framework\TestCase;

final class ValidacionValidatorTest extends TestCase {

    public function testCodigoDe32HexEsValido(): void {
        $errores = (new ValidacionValidator())->validate(['codigo' => bin2hex(random_bytes(16)), 'id_evento' => 3]);
        $this->assertSame([], $errores);
    }

    public function testCodigoCortoEsRechazado(): void {
        $errores = (new ValidacionValidator())->validate(['codigo' => 'abc123', 'id_evento' => 3]);
        $this->assertArrayHasKey('codigo', $errores);
    }
}