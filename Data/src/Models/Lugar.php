<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Lugar extends Model {
    protected $table = 'lugar';
    protected $primaryKey = 'id_lugar';
    public $timestamps = false;

    protected $fillable = ['nombre', 'direccion', 'capacidad'];

    protected $casts = [
        'id_lugar'  => 'integer',
        'capacidad' => 'integer',
    ];

    public function eventos()
    {
        return $this->hasMany(Evento::class, 'id_lugar');
    }
}