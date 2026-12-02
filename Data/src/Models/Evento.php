<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Evento extends Model {
    protected $table = 'evento';
    protected $primaryKey = 'id_evento';
    public $timestamps = false;

    protected $fillable = ['titulo', 'descripcion', 'fecha_inicio', 'fecha_fin', 'id_categoria', 'id_lugar', 'imagen_banner'];

    protected $casts = [
        'id_evento'      => 'integer',
        'id_categoria'   => 'integer',
        'id_lugar'       => 'integer',
        'id_organizador' => 'integer',
        'finalizado'     => 'boolean',
    ];

    public function categoria() {
        return $this->belongsTo(Categoria::class, 'id_categoria');
    }

    public function lugar() {
        return $this->belongsTo(Lugar::class, 'id_lugar');
    }
}