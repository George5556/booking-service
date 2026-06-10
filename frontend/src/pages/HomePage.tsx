import { ArrowRight, Images, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

export function HomePage() {
  return (
    <section className="home-hero">
      <div className="hero-overlay">
        <div className="hero-content">
          <p className="eyebrow">Бронирование без лишней переписки</p>
          <h1>Servisi Bron</h1>
          <p>
            Каталог объектов, понятные интервалы, личный кабинет пользователя и рабочая админ-панель
            для подтверждения заявок.
          </p>
          <div className="hero-actions">
            <Link className="primary-button" to="/items">
              Перейти в каталог
              <ArrowRight aria-hidden="true" />
            </Link>
            <Link className="ghost-button" to="/auth">
              Войти или зарегистрироваться
            </Link>
          </div>
        </div>
      </div>
      <div className="feature-strip" aria-label="Возможности сервиса">
        <span>
          <ShieldCheck aria-hidden="true" />
          JWT и роли
        </span>
        <span>
          <Images aria-hidden="true" />
          Изображения по URL
        </span>
        <span>
          <CalendarIcon />
          Защита от пересечений
        </span>
      </div>
    </section>
  );
}

function CalendarIcon() {
  return <span className="calendar-dot" aria-hidden="true" />;
}
