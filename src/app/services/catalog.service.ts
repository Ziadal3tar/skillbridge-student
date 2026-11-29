import { timeout } from 'rxjs';
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { apiBaseUrl } from '../../environments/environment';

export interface Course {
  _id: string; title: string; category: string; description?: string; level?:string; minutes?:number; outcome?:string; preview?:string; image?: string;
  createdBy?: { name: string }; averageRating?: number; totalReviews?: number;
}
export interface CourseCard extends Course { lessonCount: number }
export interface CourseDetail extends Course { lessons: { _id: string; title: string; summary?: string; position: number }[] }
export interface Catalog { courses: CourseCard[]; categories: string[]; total: number; pages: number; page: number }

@Injectable({providedIn: 'root'})
export class CatalogService {
  private readonly http = inject(HttpClient);
  private readonly url = apiBaseUrl + '/courses';
  list(keyword = '', category = '', page = 1, limit = 12, sort = 'newest') {
    return this.http.get<Catalog>(this.url, { params: {keyword, category, page, limit, sort} }).pipe(timeout(8000));
  }
  detail(id: string) { return this.http.get<CourseDetail>(this.url + '/' + encodeURIComponent(id)).pipe(timeout(8000)); }
}
