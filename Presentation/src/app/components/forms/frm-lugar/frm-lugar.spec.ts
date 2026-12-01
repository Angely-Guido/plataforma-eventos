import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { LugarModel } from '../../../shared/models/lugar-model';
import { FrmLugar } from './frm-lugar';

describe('FrmLugar', () => {
  function crear(data: { titulo: string; data?: LugarModel }) {
    TestBed.configureTestingModule({
      imports: [FrmLugar],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MAT_DIALOG_DATA, useValue: data },
        { provide: MatDialogRef, useValue: { close: () => {} } },
      ],
    });
    const fixture = TestBed.createComponent(FrmLugar);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  it('should create', () => {
    expect(crear({ titulo: 'Nuevo lugar' })).toBeTruthy();
  });

  it('acepta unos datos completos y válidos', () => {
    const component = crear({ titulo: 'Nuevo lugar' });
    component.objLugar.set({ nombre: 'Teatro Nacional', direccion: 'Avenida 2, San José', capacidad: '800' });

    expect(component.frmLugar().invalid()).toBe(false);
  });

  it('rechaza una capacidad en cero, con decimales o con letras', () => {
    const component = crear({ titulo: 'Nuevo lugar' });
    const base = { nombre: 'Teatro Nacional', direccion: 'Avenida 2, San José' };

    for (const capacidad of ['0', '12.5', 'abc', '']) {
      component.objLugar.set({ ...base, capacidad });
      expect(component.frmLugar.capacidad().invalid()).toBe(true);
    }
  });

  it('al editar carga los datos del lugar', () => {
    const component = crear({
      titulo: 'Editar lugar',
      data: { id_lugar: 3, nombre: 'Estadio', direccion: 'La Sabana', capacidad: 35000 },
    });

    expect(component.objLugar().nombre).toBe('Estadio');
    expect(component.objLugar().capacidad).toBe('35000');
  });
});