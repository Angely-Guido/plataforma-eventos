import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FrmTipoEntrada } from './frm-tipo-entrada';

describe('FrmTipoEntrada', () => {
  let component: FrmTipoEntrada;
  let fixture: ComponentFixture<FrmTipoEntrada>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FrmTipoEntrada],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: { titulo: 'Nuevo tipo de entrada', maxCupo: 100 } },
        { provide: MatDialogRef, useValue: { close: () => {} } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FrmTipoEntrada);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});