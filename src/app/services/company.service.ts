import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Company } from '../pages/apps/company/company';

@Injectable({
  providedIn: 'root'
})
export class CompanyService {
  private apiUrl = `${environment.apiUrl}/companies`;

  constructor(private http: HttpClient) {}
  companyExists(): Observable<boolean> {
    return this.http.get<boolean>(`${this.apiUrl}/companyExist`);
  }
  // Get all companies
  getAllCompanies(): Observable<Company[]> {
    return this.http.get<Company[]>(this.apiUrl);
  }

  // Get a company by ID
  getCompanyById(id: number): Observable<Company> {
    return this.http.get<Company>(`${this.apiUrl}/${id}`);
  }

  // Create a new company
  createCompany(company: FormData): Observable<Company> {
    return this.http.post<Company>(this.apiUrl, company);
  }

  // Update an existing company
  updateCompany(company: FormData): Observable<Company> {
    return this.http.put<Company>(`${this.apiUrl}/update`, company);
  }

  // Delete a company by ID
  deleteCompany(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // Get company details for the logged-in HR
  getCompanyByLoggedInHr(): Observable<Company> {
    return this.http.get<Company>(`${this.apiUrl}/loggedInHr`);
  }
}
