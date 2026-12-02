<?php

declare(strict_types=1);

use App\Validators\EventoValidator;
use PHPUnit\Framework\TestCase;

final class EventoValidatorTest extends TestCase {

    private function datos(array $cambios = []): array {
        return array_merge([
            'titulo'       => 'Concierto de fin de año',
            'fecha_inicio' => '2027-01-15 19:00:00',
            'fecha_fin'    => '2027-01-15 23:00:00',
            'id_categoria' => 1,
            'id_lugar'     => 1,
        ], $cambios);
    }

    public function testEventoValidoNoTieneErrores(): void {
        $this->assertSame([], (new EventoValidator())->validate($this->datos()));
    }

    // RN-03
    public function testFinAntesDelInicioEsRechazado(): void {
        $errores = (new EventoValidator())->validate($this->datos(['fecha_fin' => '2027-01-15 18:00:00']));
        $this->assertArrayHasKey('fecha_fin', $errores);
    }

    // RN-03: tampoco puede terminar a la misma hora que empieza
    public function testFinIgualAlInicioEsRechazado(): void {
        $errores = (new EventoValidator())->validate($this->datos(['fecha_fin' => '2027-01-15 19:00:00']));
        $this->assertArrayHasKey('fecha_fin', $errores);
    }

    public function testFechaConFormatoMaloEsRechazada(): void {
        $errores = (new EventoValidator())->validate($this->datos(['fecha_inicio' => '15/01/2027']));
        $this->assertArrayHasKey('fecha_inicio', $errores);
    }

    public function testTituloMuyCortoEsRechazado(): void {
        $errores = (new EventoValidator())->validate($this->datos(['titulo' => 'ab']));
        $this->assertArrayHasKey('titulo', $errores);
    }
}