export interface Subscription {
  id: number;
  planName: string;
  features: string;
  price: number;
  duration: number; // Duration in months
}
