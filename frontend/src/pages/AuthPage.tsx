import { LogIn, UserPlus } from "lucide-react";
import { FormEvent, useState } from "react";
import { Navigate } from "react-router-dom";

import { ApiError } from "../api/client";
import { useAuth } from "../auth/AuthContext";

type AuthMode = "login" | "register";

export function AuthPage() {
  const { user, login, register } = useAuth();
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user) {
    return <Navigate to={user.role === "admin" ? "/admin" : "/account"} replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register(email, password);
      }
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : "Проверьте email и пароль.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="page auth-page">
      <div className="auth-panel">
        <div className="section-heading">
          <p className="eyebrow">{mode === "login" ? "Вход" : "Регистрация"}</p>
          <h2>{mode === "login" ? "Продолжить работу" : "Создать аккаунт"}</h2>
        </div>
        <div className="segmented-control" role="tablist" aria-label="Режим авторизации">
          <button className={mode === "login" ? "active" : ""} type="button" onClick={() => setMode("login")}>
            Вход
          </button>
          <button
            className={mode === "register" ? "active" : ""}
            type="button"
            onClick={() => setMode("register")}
          >
            Регистрация
          </button>
        </div>
        <form className="stack-form" onSubmit={handleSubmit}>
          <label>
            Email
            <input
              autoComplete="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label>
            Пароль
            <input
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              minLength={8}
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {mode === "login" ? <LogIn aria-hidden="true" /> : <UserPlus aria-hidden="true" />}
            {isSubmitting ? "Отправка..." : mode === "login" ? "Войти" : "Зарегистрироваться"}
          </button>
          {error && <p className="error-box">{error}</p>}
        </form>
      </div>
    </section>
  );
}
