import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { ApiError, api } from "../api/client";
import { BookingForm } from "../components/BookingForm";
import type { Item } from "../types";

export function ItemPage() {
  const { id } = useParams();
  const [item, setItem] = useState<Item | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const itemId = Number(id);
    if (!Number.isInteger(itemId)) {
      setError("Некорректный идентификатор объекта.");
      setIsLoading(false);
      return;
    }
    api
      .item(itemId)
      .then(setItem)
      .catch((reason) => setError(reason instanceof ApiError ? reason.message : "Объект не найден."))
      .finally(() => setIsLoading(false));
  }, [id, reloadKey]);

  if (isLoading) {
    return <section className="page narrow-page">Загрузка объекта...</section>;
  }

  if (error || !item) {
    return (
      <section className="page narrow-page">
        <p className="error-box">{error ?? "Объект не найден."}</p>
        <Link className="text-action" to="/items">
          <ArrowLeft aria-hidden="true" />
          Назад в каталог
        </Link>
      </section>
    );
  }

  return (
    <section className="page item-detail">
      <Link className="text-action" to="/items">
        <ArrowLeft aria-hidden="true" />
        Назад в каталог
      </Link>
      <div className="item-detail-grid">
        <img src={item.image_url} alt={item.title} />
        <div className="item-detail-copy">
          <p className="eyebrow">Объект #{item.id}</p>
          <h2>{item.title}</h2>
          <p>{item.description}</p>
          <BookingForm itemId={item.id} onBooked={() => setReloadKey((value) => value + 1)} />
        </div>
      </div>
    </section>
  );
}
