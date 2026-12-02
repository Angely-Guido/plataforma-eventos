import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { CategoriaModel } from '../../../shared/models/categoria-model';
import { FrmCategoria } from './frm-categoria';

describe('FrmCategoria', () => {
  function crear(data: { titulo: string; data?: CategoriaModel }) {
    TestBed.configureTestingModule({
      imports: [FrmCategoria],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MAT_DIALOG_DATA, useValue: data },
        { provide: MatDialogRef, useValue: { close: () => {} } },
      ],
    });
    const fixture = TestBed.createComponent(FrmCategoria);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  it('should create', () => {
    expect(crear({ titulo: 'Nueva categoría' })).toBeTruthy();
  });

  it('acepta un nombre válido y una descripción vacía', () => {
    const component = crear({ titulo: 'Nueva categoría' });
    component.objCategoria.set({ nombre: 'Teatro', descripcion: '' });

    expect(component.frmCategoria().invalid()).toBe(false);
  });

  it('rechaza un nombre vacío y una descripción demasiado larga', () => {
    const component = crear({ titulo: 'Nueva categoría' });
    component.objCategoria.set({ nombre: '', descripcion: 'x'.repeat(256) });

    expect(component.frmCategoria.nombre().invalid()).toBe(true);
    expect(component.frmCategoria.descripcion().invalid()).toBe(true);
  });

  it('al editar carga los datos de la categoría', () => {
    const component = crear({
      titulo: 'Editar categoría',
      data: { id_categoria: 2, nombre: 'Música', descripcion: null },
    });

    expect(component.objCategoria().nombre).toBe('Música');
    expect(component.objCategoria().descripcion).toBe('');
  });
});