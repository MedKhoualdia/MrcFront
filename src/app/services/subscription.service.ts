import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Subscription } from '../pages/theme-pages/pricing/subscription';
import {environment} from "../../environments/environment"; // Adjust the path as needed

@Injectable({
  providedIn: 'root',
})
export class SubscriptionService {
  private baseUrl = environment.apiUrl+"/subscriptions" // The base URL for the API endpoint

  constructor(private http: HttpClient) {}

  // Fetch all subscriptions
  getAllSubscriptions(): Observable<Subscription[]> {
    return this.http.get<Subscription[]>(`${this.baseUrl}`);
  }

  // Create a new subscription
  createSubscription(subscription: Subscription): Observable<Subscription> {
    return this.http.post<Subscription>(`${this.baseUrl}`, subscription);
  }

  // Update an existing subscription
  updateSubscription(id: number, subscription: Subscription): Observable<Subscription> {
    return this.http.put<Subscription>(`${this.baseUrl}/${id}`, subscription);
  }

  // Delete a subscription
  deleteSubscription(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
  assignSubscription(hrId: number, subscription: Subscription): Observable<any> {
    const url = `${this.baseUrl}/user/${hrId}/${subscription.id}/subscription`; // Adjust the endpoint as needed
    return this.http.post(url, subscription);
  }

}
