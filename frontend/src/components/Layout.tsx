import { CalendarCheck, LogOut, ShieldCheck, UserRound } from "lucide-react";
import { Link, NavLink } from "react-router-dom";

import { useAuth } from "../auth/AuthContext";

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/">
          <CalendarCheck aria-hidden="true" />
          <span>Servisi Bron</span>
        </Link>
        <nav className="nav-links" aria-label="Основная навигация">
          <NavLink to="/items">Каталог</NavLink>
          {user && <NavLink to="/account">Кабинет</NavLink>}
          {user?.role === "admin" && <NavLink to="/admin">Админ</NavLink>}
        </nav>
        <div className="topbar-actions">
          {user ? (
            <>
              <span className="user-pill" title={user.role === "admin" ? "Администратор" : "Пользователь"}>
                {user.role === "admin" ? <ShieldCheck aria-hidden="true" /> : <UserRound aria-hidden="true" />}
                {user.email}
              </span>
              <button className="icon-button" type="button" onClick={logout} title="Выйти">
                <LogOut aria-hidden="true" />
              </button>
            </>
          ) : (
            <Link className="primary-link" to="/auth">
              Войти
            </Link>
          )}
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
