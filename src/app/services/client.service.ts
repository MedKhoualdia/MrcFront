import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Client, ClientCreateRequest, ClientResponse, ClientListResponse } from '../models/project.model';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ClientService {
  private baseUrl = environment.apiUrl ;

  constructor(private http: HttpClient) { }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  /**
   * Create a new client
   */
  createClient(client: ClientCreateRequest): Observable<ClientResponse> {
    return this.http.post<ClientResponse>(
      `${this.baseUrl}/admin/clients`,
      client,
      { headers: this.getHeaders() }
    );
  }

  /**
   * Get all clients
   */
  getClients(): Observable<Client[]> {
    return this.http.get<ClientListResponse>(
      `${this.baseUrl}/admin/clients`,
      { headers: this.getHeaders() }
    ).pipe(
      map((response: ClientListResponse) => response.data || [])
    );
  }

  /**
   * Get client by ID
   */
  getClientById(id: number): Observable<Client> {
    return this.http.get<Client>(
      `${this.baseUrl}/admin/clients/${id}`,
      { headers: this.getHeaders() }
    );
  }

  /**
   * Update client
   */
  updateClient(id: number, client: ClientCreateRequest): Observable<ClientResponse> {
    return this.http.put<ClientResponse>(
      `${this.baseUrl}/admin/clients/${id}`,
      client,
      { headers: this.getHeaders() }
    );
  }

  /**
   * Delete client
   */
  deleteClient(id: number): Observable<any> {
    return this.http.delete(
      `${this.baseUrl}/admin/clients/${id}`,
      { headers: this.getHeaders() }
    );
  }
}