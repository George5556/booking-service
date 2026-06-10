import type { AuthToken, Booking, BookingStatus, Item, ItemFormData, User } from "../types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (!(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { detail?: string } | null;
    throw new ApiError(body?.detail ?? "Ошибка запроса", response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export const api = {
  register(email: string, password: string) {
    return request<AuthToken>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
  },
  login(email: string, password: string) {
    return request<AuthToken>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
  },
  me(token: string) {
    return request<User>("/auth/me", {}, token);
  },
  items() {
    return request<Item[]>("/items");
  },
  item(id: number) {
    return request<Item>(`/items/${id}`);
  },
  createBooking(token: string, itemId: number, startDatetime: string, endDatetime: string) {
    return request<Booking>(
      "/bookings",
      {
        method: "POST",
        body: JSON.stringify({
          item_id: itemId,
          start_datetime: startDatetime,
          end_datetime: endDatetime
        })
      },
      token
    );
  },
  myBookings(token: string) {
    return request<Booking[]>("/bookings/me", {}, token);
  },
  cancelBooking(token: string, bookingId: number) {
    return request<Booking>(`/bookings/${bookingId}`, { method: "DELETE" }, token);
  },
  createItem(token: string, data: ItemFormData) {
    return request<Item>(
      "/admin/items",
      { method: "POST", body: JSON.stringify(data) },
      token
    );
  },
  updateItem(token: string, id: number, data: ItemFormData) {
    return request<Item>(
      `/admin/items/${id}`,
      { method: "PUT", body: JSON.stringify(data) },
      token
    );
  },
  deleteItem(token: string, id: number) {
    return request<Item>(`/admin/items/${id}`, { method: "DELETE" }, token);
  },
  adminBookings(token: string) {
    return request<Booking[]>("/admin/bookings", {}, token);
  },
  updateBookingStatus(token: string, bookingId: number, status: BookingStatus) {
    return request<Booking>(
      `/admin/bookings/${bookingId}`,
      { method: "PATCH", body: JSON.stringify({ status }) },
      token
    );
  }
};
