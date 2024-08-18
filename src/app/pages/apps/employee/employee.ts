export interface Employee {
  id: number;
  user: {
    id: number;
    username: string;
    email: string;
    firstName: string;
    lastName: string;
    phoneNumber: string;
    profileImage?: string;
  };
  clients: any[];
  transactions: any[];
  stockedProducts: any[];
  company: {
    id: number;
    name: string;
  };
}
