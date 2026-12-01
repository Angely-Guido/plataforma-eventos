import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TiposEntradaComponent } from './tipos-entrada-component';

describe('TiposEntradaComponent', () => {
  let component: TiposEntradaComponent;
  let fixture: ComponentFixture<TiposEntradaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TiposEntradaComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(TiposEntradaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});