import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FrmRegistro } from './frm-registro';
import { MatDialogRef } from '@angular/material/dialog';
describe('FrmRegistro', () => {
  let component: FrmRegistro;
  let fixture: ComponentFixture<FrmRegistro>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FrmRegistro],
      providers: [{ provide: MatDialogRef, useValue: {} }],
    }).compileComponents();

    fixture = TestBed.createComponent(FrmRegistro);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
