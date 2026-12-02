import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import { FrmLogin } from './frm-login';

describe('FrmLogin', () => {
  let component: FrmLogin;
  let fixture: ComponentFixture<FrmLogin>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FrmLogin],
      providers: [{ provide: MatDialogRef, useValue: {} }],
    }).compileComponents();

    fixture = TestBed.createComponent(FrmLogin);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});