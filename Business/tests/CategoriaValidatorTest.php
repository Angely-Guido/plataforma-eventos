<?php

declare(strict_types=1);

use App\Validators\CategoriaValidator;
use PHPUnit\Framework\TestCase;

final class CategoriaValidatorTest extends TestCase {

    private function validar(array $datos): array {
        return (new CategoriaValidator())->validate($datos);
    }

    public function testCategoriaSinDescripcionEsValida(): void {
        $this->assertSame([], $this->validar(['nombre' => 'Concierto']));
    }

    public function testNombreDeSoloEspaciosEsRechazado(): void {
        $this->assertArrayHasKey('nombre', $this->validar(['nombre' => '    ']));
    }

    public function testNombreDe51CaracteresEsRechazado(): void {
        $this->assertArrayHasKey('nombre', $this->validar(['nombre' => str_repeat('a', 51)]));
    }

    public function testDescripcionDe256CaracteresEsRechazada(): void {
        $errores = $this->validar(['nombre' => 'Concierto', 'descripcion' => str_repeat('a', 256)]);
        $this->assertArrayHasKey('descripcion', $errores);
    }
}