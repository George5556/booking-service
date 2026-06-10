import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import type { Item } from "../types";

export function ItemCard({ item }: { item: Item }) {
  return (
    <article className="item-card">
      <img src={item.image_url} alt={item.title} loading="lazy" />
      <div className="item-card-body">
        <h3>{item.title}</h3>
        <p>{item.description}</p>
        <Link className="text-action" to={`/items/${item.id}`}>
          Забронировать
          <ArrowRight aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
