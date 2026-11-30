<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TipoEntrada extends Model {
    protected $table = 'tipo_entrada';
    protected $primaryKey = 'id_tipo_entrada';
    public $timestamps = false;

    protected $fillable = ['id_evento', 'nombre', 'precio', 'cupo'];

    protected $casts = [
        'id_tipo_entrada' => 'integer',
        'id_evento'       => 'integer',
        'precio'          => 'decimal:2',
        'cupo'            => 'integer',
    ];

    public function evento()
    {
        return $this->belongsTo(Evento::class, 'id_evento');
    }

    public function entradas()
    {
        return $this->hasMany(Entrada::class, 'id_tipo_entrada');
    }
}