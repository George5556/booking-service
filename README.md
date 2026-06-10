# Servisi Bron

Production-ready сервис бронирования с разделёнными backend и frontend:

- `backend/`: FastAPI, Python 3.12, SQLAlchemy 2.0, Alembic, PostgreSQL, JWT, роли `user` и `admin`.
- `frontend/`: React, Vite, TypeScript, HashRouter для GitHub Pages, адаптивный UI.
- `docker-compose.yml`: локальный запуск PostgreSQL, API и frontend.
- `.github/workflows/`: CI для backend/frontend и публикация frontend на GitHub Pages.

## Структура

```text
.
├── backend
│   ├── alembic
│   │   └── versions/0001_initial.py
│   ├── app
│   │   ├── core
│   │   ├── db
│   │   ├── routers
│   │   ├── services
│   │   ├── main.py
│   │   ├── models.py
│   │   └── schemas.py
│   ├── tests
│   ├── Dockerfile
│   ├── alembic.ini
│   └── pyproject.toml
├── frontend
│   ├── src
│   │   ├── api
│   │   ├── auth
│   │   ├── components
│   │   ├── pages
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── Dockerfile
│   ├── package.json
│   └── vite.config.ts
├── .github/workflows
│   ├── ci.yml
│   └── pages.yml
├── docker-compose.yml
├── render.yaml
└── .env.example
```

## Быстрый локальный запуск

```bash
cp .env.example .env
docker compose up --build
```

После запуска:

- Frontend: http://localhost:8080
- Backend API: http://localhost:8000
- Swagger/OpenAPI: http://localhost:8000/docs
- PostgreSQL: localhost:5432

Первый зарегистрированный пользователь автоматически получает роль `admin`. Все следующие пользователи получают роль `user`.

## Backend без Docker

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -e ".[dev]"
alembic upgrade head
uvicorn app.main:app --reload
```

Для Linux/macOS активация окружения:

```bash
source .venv/bin/activate
```

## Frontend без Docker

```bash
cd frontend
npm install
npm run dev
```

Создайте `frontend/.env.local`, если backend работает не на стандартном адресе:

```env
VITE_API_BASE_URL=http://localhost:8000
```

## API

Auth:

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`

Items:

- `GET /items`
- `GET /items/{id}`

Bookings:

- `POST /bookings`
- `GET /bookings/me`
- `DELETE /bookings/{id}`

Admin:

- `POST /admin/items`
- `PUT /admin/items/{id}`
- `DELETE /admin/items/{id}`
- `GET /admin/bookings`
- `PATCH /admin/bookings/{id}`

`PATCH /admin/bookings/{id}` добавлен для требований админ-панели: подтверждение, отмена и возврат бронирования в `pending`.

## Бизнес-логика

- Бронирование создаётся в статусе `pending`.
- Статусы `pending` и `confirmed` блокируют пересечение интервалов одного объекта.
- Статус `cancelled` не блокирует новые бронирования.
- Пользователь видит и отменяет только свои бронирования.
- Администратор управляет объектами, видит все бронирования и меняет их статусы.
- Удаление объекта в админке делает его неактивным, чтобы не ломать историю бронирований.

## Изображения

Файлы изображений не хранятся локально. В админке указывается внешний URL изображения.

Практичные источники:

- Unsplash: https://unsplash.com
- Pexels: https://www.pexels.com

Для production лучше использовать прямые CDN URL изображений и проверять их лицензии под ваш сценарий использования.

## Проверки

Backend:

```bash
cd backend
pip install -e ".[dev]"
ruff check .
pytest --cov=app --cov-report=term-missing
```

Frontend:

```bash
cd frontend
npm install
npm run lint
npm run build
```

## Deploy backend на Render

Вариант 1: Blueprint.

1. Опубликуйте репозиторий на GitHub.
2. В Render выберите `New` -> `Blueprint`.
3. Укажите этот репозиторий.
4. Render прочитает `render.yaml`, создаст PostgreSQL и web service.
5. После создания backend обновите `BACKEND_CORS_ORIGINS`, добавив URL GitHub Pages frontend.

Вариант 2: вручную.

1. Создайте Render PostgreSQL.
2. Создайте Web Service из репозитория.
3. Runtime: Docker.
4. Root Directory: `backend`.
5. Health Check Path: `/health`.
6. Environment:
   - `DATABASE_URL`: Render internal database URL.
   - `JWT_SECRET_KEY`: длинная случайная строка.
   - `JWT_ALGORITHM`: `HS256`.
   - `ACCESS_TOKEN_EXPIRE_MINUTES`: `1440`.
   - `BACKEND_CORS_ORIGINS`: URL frontend, например `https://OWNER.github.io/REPO`.

Dockerfile backend выполняет `alembic upgrade head` перед стартом API.

## Deploy frontend на GitHub Pages

1. В настройках репозитория откройте `Settings` -> `Pages`.
2. Source выберите `GitHub Actions`.
3. В `Settings` -> `Secrets and variables` -> `Actions` -> `Variables` добавьте:
   - `VITE_API_BASE_URL`: публичный URL backend на Render.
4. Запустите workflow `Deploy frontend to GitHub Pages` или сделайте push в `main`.

Frontend использует `HashRouter`, поэтому прямое обновление страниц на GitHub Pages работает без отдельной настройки rewrite.

## Создание GitHub-репозитория

Локально:

```bash
git init
git add .
git commit -m "Initial booking service"
```

Через GitHub CLI:

```bash
gh repo create SERVISI_BRON --private --source=. --remote=origin --push
```

Для публичного репозитория замените `--private` на `--public`.
