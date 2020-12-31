import { Injectable } from '@angular/core';
import {HttpClient } from '@angular/common/http';
import {PlatformLocation} from '@angular/common';
import {AuthService} from '../../../auth/services/auth.service';
import {RequestsService} from '../requests/requests.service';
import {Category} from "../../models/categories/category";

@Injectable({
  providedIn: 'root',
})
export class CategoriesService {
  private backendUrl: string;

  constructor(
    private http: HttpClient,
    private requestsService: RequestsService,
    private authService: AuthService,
    private location: PlatformLocation) {
     this.backendUrl = (this.location as any).location.origin;
  }

  public getPossibleCategories() {
    return [
      { id: 'A', name: 'A' },
      { id: 'A2', name: 'A2' },
      { id: 'A1', name: 'A1' },
      { id: 'AM', name: 'AM' },
      { id: 'B', name: 'B' },
      { id: 'B2', name: 'B2' },
      { id: 'B1', name: 'B1' },
      { id: 'C', name: 'C' },
      { id: 'C1', name: 'C1' },
      { id: 'D', name: 'D' },
      { id: 'D1', name: 'D1' },
      { id: 'T', name: 'T' },
      { id: 'BE', name: 'BE' },
      { id: 'CE', name: 'CE' },
      { id: 'DE', name: 'DE' },
      { id: 'C1E', name: 'C1E' },
      { id: 'D1E', name: 'D1E' },
    ];
  }

  public getGlobalCategories() {
    const url = `${this.backendUrl}/api/v1/categories/`;
    return this.requestsService.getRequest(url);
  }

  public getCategoriesFromOrganisation(organisationId: string) {
    const url = `${this.backendUrl}/api/v1/categories/?organisation=${organisationId}`;
    return this.requestsService.getRequest(url);
  }

  public getCategoriesFromActiveOrganisation() {
    const organisationId = this.authService.getCurrentOrganisation().uuid;
    const url = `${this.backendUrl}/api/v1/categories/?organisation=${organisationId}`;
    return this.requestsService.getRequestAuthenticated(url);
  }

  public getCategoryName(categoryId: string, categories: Category[]) {
    return categories.find(x => x.id === categoryId).name;
  }
}
