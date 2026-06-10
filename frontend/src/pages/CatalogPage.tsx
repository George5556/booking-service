import { useEffect, useState } from "react";

import { ApiError, api } from "../api/client";
import { ItemCard } from "../components/ItemCard";
import type { Item } from "../types";

export function CatalogPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api
      .items()
      .then(setItems)
      .catch((reason) => setError(reason instanceof ApiError ? reason.message : "Не удалось загрузить каталог."))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <section className="page">
      <div className="section-heading">
        <p className="eyebrow">Каталог</p>
        <h2>Доступные объекты</h2>
      </div>
      {isLoading && <p className="muted">Загружаем объекты...</p>}
      {error && <p className="error-box">{error}</p>}
      {!isLoading && !error && items.length === 0 && (
        <p className="empty-state">Пока нет активных объектов. Администратор может добавить их в разделе `/admin`.</p>
      )}
      <div className="items-grid">
        {items.map((item) => (
          <ItemCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}
