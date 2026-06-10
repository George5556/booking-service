import { RotateCw, XCircle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { ApiError, api } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { StatusBadge } from "../components/StatusBadge";
import type { Booking } from "../types";

export function AccountPage() {
  const { token, user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadBookings = useCallback(async () => {
    if (!token) {
      return;
    }
    setIsLoading(true);
    try {
      setBookings(await api.myBookings(token));
      setError(null);
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : "Не удалось загрузить бронирования.");
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  async function cancelBooking(id: number) {
    if (!token) {
      return;
    }
    try {
      await api.cancelBooking(token, id);
      await loadBookings();
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : "Не удалось отменить бронирование.");
    }
  }

  return (
    <section className="page">
      <div className="section-heading split-heading">
        <div>
          <p className="eyebrow">Личный кабинет</p>
          <h2>{user?.email}</h2>
        </div>
        <button className="secondary-button" type="button" onClick={loadBookings}>
          <RotateCw aria-hidden="true" />
          Обновить
        </button>
      </div>
      {isLoading && <p className="muted">Загружаем историю...</p>}
      {error && <p className="error-box">{error}</p>}
      {!isLoading && bookings.length === 0 && <p className="empty-state">У вас пока нет бронирований.</p>}
      <div className="booking-list">
        {bookings.map((booking) => (
          <article className="booking-row" key={booking.id}>
            <div>
              <h3>{booking.item?.title ?? `Объект #${booking.item_id}`}</h3>
              <p>
                {formatDateTime(booking.start_datetime)} - {formatDateTime(booking.end_datetime)}
              </p>
            </div>
            <StatusBadge status={booking.status} />
            {booking.status !== "cancelled" && (
              <button className="danger-button" type="button" onClick={() => cancelBooking(booking.id)}>
                <XCircle aria-hidden="true" />
                Отменить
              </button>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("ru", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}
