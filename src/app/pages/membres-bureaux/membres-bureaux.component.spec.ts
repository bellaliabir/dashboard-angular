import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MembresBureauxComponent } from './membres-bureaux.component';

describe('MembresBureauxComponent', () => {
  let component: MembresBureauxComponent;
  let fixture: ComponentFixture<MembresBureauxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MembresBureauxComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MembresBureauxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
