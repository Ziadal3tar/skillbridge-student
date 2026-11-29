import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DisplayCoursesComponent } from './display-courses.component';

describe('DisplayCoursesComponent', () => {
  let component: DisplayCoursesComponent;
  let fixture: ComponentFixture<DisplayCoursesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
      imports: [DisplayCoursesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DisplayCoursesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
