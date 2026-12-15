import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PractitionerDashboard } from './practitioner-dashboard';

describe('PractitionerDashboard', () => {
  let component: PractitionerDashboard;
  let fixture: ComponentFixture<PractitionerDashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PractitionerDashboard],
    }).compileComponents();

    fixture = TestBed.createComponent(PractitionerDashboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
