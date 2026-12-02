import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MisEntradasComponent } from './mis-entradas-component';

describe('MisEntradasComponent', () => {
  let component: MisEntradasComponent;
  let fixture: ComponentFixture<MisEntradasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MisEntradasComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(MisEntradasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});