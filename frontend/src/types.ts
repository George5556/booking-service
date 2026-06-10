export type UserRole = "user" | "admin";
export type BookingStatus = "pending" | "confirmed" | "cancelled";

export interface User {
  id: number;
  email: string;
  role: UserRole;
  created_at: string;
}

export interface AuthToken {
  access_token: string;
  token_type: "bearer";
  user: User;
}

export interface Item {
  id: number;
  title: string;
  description: string;
  image_url: string;
  is_active: boolean;
  created_at: string;
}

export interface Booking {
  id: number;
  user_id: number;
  item_id: number;
  start_datetime: string;
  end_datetime: string;
  status: BookingStatus;
  created_at: string;
  item?: Item | null;
  user?: User | null;
}

export interface ItemFormData {
  title: string;
  description: string;
  image_url: string;
  is_active: boolean;
}
