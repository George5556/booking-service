import { CalendarPlus } from "lucide-react";
import { FormEvent, useState } from "react";

import { ApiError, api } from "../api/client";
import { useAuth } from "../auth/AuthContext";

interface BookingFormProps {
  itemId: number;
  onBooked: () => void;
}

export function BookingForm({ itemId, onBooked }: BookingFormProps) {
  const { token, user } = useAuth();
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    if (!token || !user) {
      setMessage("Войдите, чтобы создать бронирование.");
      return;
    }
    if (!start || !end) {
      setMessage("Выберите начало и окончание бронирования.");
      return;
    }

    setIsSubmitting(true);
    try {
      await api.createBooking(token, itemId, new Date(start).toISOString(), new Date(end).toISOString());
      setStart("");
      setEnd("");
      setMessage("Бронирование создано и ожидает подтверждения.");
      onBooked();
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Не удалось создать бронирование.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="booking-form" onSubmit={handleSubmit}>
      <label>
        Начало
        <input type="datetime-local" value={start} onChange={(event) => setStart(event.target.value)} />
      </label>
      <label>
        Окончание
        <input type="datetime-local" value={end} onChange={(event) => setEnd(event.target.value)} />
      </label>
      <button className="primary-button" type="submit" disabled={isSubmitting}>
        <CalendarPlus aria-hidden="true" />
        {isSubmitting ? "Создание..." : "Забронировать"}
      </button>
      {message && <p className="form-message">{message}</p>}
    </form>
  );
}
