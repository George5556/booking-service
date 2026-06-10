import { CheckCircle2, Pencil, PlusCircle, Save, Trash2, XCircle } from "lucide-react";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

import { ApiError, api } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { StatusBadge } from "../components/StatusBadge";
import type { Booking, BookingStatus, Item, ItemFormData } from "../types";

const emptyForm: ItemFormData = {
  title: "",
  description: "",
  image_url: "",
  is_active: true
};

export function AdminPage() {
  const { token } = useAuth();
  const [items, setItems] = useState<Item[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [form, setForm] = useState<ItemFormData>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"items" | "bookings">("items");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const activeItems = useMemo(() => items.filter((item) => item.is_active), [items]);

  const loadData = useCallback(async () => {
    if (!token) {
      return;
    }
    try {
      const [catalog, allBookings] = await Promise.all([api.items(), api.adminBookings(token)]);
      setItems(catalog);
      setBookings(allBookings);
      setError(null);
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : "Не удалось загрузить данные админ-панели.");
    }
  }, [token]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function editItem(item: Item) {
    setEditingId(item.id);
    setForm({
      title: item.title,
      description: item.description,
      image_url: item.image_url,
      is_active: item.is_active
    });
    setActiveTab("items");
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleItemSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) {
      return;
    }
    setError(null);
    setMessage(null);
    try {
      if (editingId) {
        await api.updateItem(token, editingId, form);
        setMessage("Объект обновлён.");
      } else {
        await api.createItem(token, form);
        setMessage("Объект добавлен.");
      }
      resetForm();
      await loadData();
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : "Не удалось сохранить объект.");
    }
  }

  async function deactivateItem(id: number) {
    if (!token) {
      return;
    }
    try {
      await api.deleteItem(token, id);
      await loadData();
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : "Не удалось удалить объект.");
    }
  }

  async function setBookingStatus(id: number, status: BookingStatus) {
    if (!token) {
      return;
    }
    try {
      await api.updateBookingStatus(token, id, status);
      await loadData();
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : "Не удалось обновить бронирование.");
    }
  }

  return (
    <section className="page admin-page">
      <div className="section-heading split-heading">
        <div>
          <p className="eyebrow">Админ-панель</p>
          <h2>Управление сервисом</h2>
        </div>
        <div className="segmented-control compact" role="tablist" aria-label="Раздел админ-панели">
          <button className={activeTab === "items" ? "active" : ""} type="button" onClick={() => setActiveTab("items")}>
            Объекты
          </button>
          <button
            className={activeTab === "bookings" ? "active" : ""}
            type="button"
            onClick={() => setActiveTab("bookings")}
          >
            Брони
          </button>
        </div>
      </div>
      {error && <p className="error-box">{error}</p>}
      {message && <p className="success-box">{message}</p>}

      {activeTab === "items" ? (
        <div className="admin-grid">
          <form className="stack-form admin-form" onSubmit={handleItemSubmit}>
            <h3>{editingId ? "Редактирование объекта" : "Новый объект"}</h3>
            <label>
              Название
              <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
            </label>
            <label>
              Описание
              <textarea
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                required
              />
            </label>
            <label>
              URL изображения
              <input
                type="url"
                value={form.image_url}
                onChange={(event) => setForm({ ...form, image_url: event.target.value })}
                required
              />
            </label>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(event) => setForm({ ...form, is_active: event.target.checked })}
              />
              Активен
            </label>
            <div className="form-actions">
              <button className="primary-button" type="submit">
                {editingId ? <Save aria-hidden="true" /> : <PlusCircle aria-hidden="true" />}
                {editingId ? "Сохранить" : "Добавить"}
              </button>
              {editingId && (
                <button className="secondary-button" type="button" onClick={resetForm}>
                  Сбросить
                </button>
              )}
            </div>
          </form>
          <div className="admin-list">
            {activeItems.map((item) => (
              <article className="admin-item-row" key={item.id}>
                <img src={item.image_url} alt={item.title} />
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
                <div className="row-actions">
                  <button className="icon-button" type="button" onClick={() => editItem(item)} title="Редактировать">
                    <Pencil aria-hidden="true" />
                  </button>
                  <button className="icon-button danger" type="button" onClick={() => deactivateItem(item.id)} title="Удалить">
                    <Trash2 aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : (
        <div className="booking-list">
          {bookings.map((booking) => (
            <article className="booking-row admin-booking-row" key={booking.id}>
              <div>
                <h3>{booking.item?.title ?? `Объект #${booking.item_id}`}</h3>
                <p>
                  {booking.user?.email ?? `Пользователь #${booking.user_id}`} · {formatDateTime(booking.start_datetime)} -{" "}
                  {formatDateTime(booking.end_datetime)}
                </p>
              </div>
              <StatusBadge status={booking.status} />
              <div className="row-actions">
                <button
                  className="icon-button confirm"
                  type="button"
                  onClick={() => setBookingStatus(booking.id, "confirmed")}
                  title="Подтвердить"
                >
                  <CheckCircle2 aria-hidden="true" />
                </button>
                <button
                  className="icon-button danger"
                  type="button"
                  onClick={() => setBookingStatus(booking.id, "cancelled")}
                  title="Отменить"
                >
                  <XCircle aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("ru", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}
