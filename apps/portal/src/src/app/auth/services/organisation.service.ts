import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { PlatformLocation } from '@angular/common';
import { map } from 'rxjs/operators';
import { Organisation } from '../models/organisation';

@Injectable({
  providedIn: 'root'
})

export class OrganisationService {
  private backendUrl: string;

  constructor(
    private http: HttpClient,
    private location: PlatformLocation
  ) { this.backendUrl = (this.location as any).location.origin; }

  public getOrganisations() {
    return this.http
    .get<any>(`${this.backendUrl}/api/v1/organisations/`).pipe(
      map((data: any) => data.map(({uuid, name }) => new Organisation(name, uuid)))
    );
  }

  public getUserOrganisations(userId) {
    return this.http
    .get<any>(`${this.backendUrl}/api/v1/organisations?user=${userId}`).pipe(
      map((data: any) => data.map(({uuid, name }) => new Organisation(name, uuid)))
    );
  }

  public addOrganisationToUser(userId, organisationId) {
    const params = {
      user: userId,
      organisation: organisationId
    };
    return this.http.post(`${this.backendUrl}/api/v1/user-organisations/`, params);
  }
}
