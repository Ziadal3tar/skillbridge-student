import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CoursesCategoryComponent } from './courses-category.component';

describe('CoursesCategoryComponent', () => {
  let component: CoursesCategoryComponent;
  let fixture: ComponentFixture<CoursesCategoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
      imports: [CoursesCategoryComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CoursesCategoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
