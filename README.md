# Carrot Lens

Приложение для работы с документами и распознавания текста на изображениях, построенное на Next.js с использованием Prisma и HeroUI.

## Требования

- Node.js 20+
- npm/pnpm/yarn
- База данных SQLite (создается автоматически)

## Установка

1. Клонируйте репозиторий:

```bash
git clone <repository-url>
cd carrot-lens
```

2. Установите зависимости:

```bash
npm install
# или
pnpm install
```

3. Создайте файл `.env` в корне проекта:

```env
DATABASE_URL="file:./dev.db"
NEXT_PUBLIC_API_URL="http://localhost:3000"
```

4. Сгенерируйте Prisma клиент и выполните миграции:

```bash
npm run prisma:generate
npm run prisma:migrate
```

## Запуск проекта

### Режим разработки

```bash
npm run dev
```

Приложение будет доступно по адресу [http://localhost:3000](http://localhost:3000)

### Production сборка

```bash
npm run build
npm run start
```

## Доступные скрипты

- `npm run dev` - запуск в режиме разработки с Turbopack
- `npm run build` - создание production сборки
- `npm run start` - запуск production сборки
- `npm run lint` - проверка кода линтером
- `npm run prisma:generate` - генерация Prisma клиента
- `npm run prisma:migrate` - выполнение миграций базы данных

## Переменные окружения

- `DATABASE_URL` - строка подключения к базе данных SQLite (например: `file:./dev.db`)
- `NEXT_PUBLIC_API_URL` - URL для API запросов (например: `http://localhost:3000`)

## Структура проекта

```
carrot-lens/
├── src/
│   ├── app/              # Next.js App Router
│   │   ├── api/          # API routes
│   │   └── view/         # Страницы просмотра
│   ├── entities/         # Сущности приложения
│   │   └── Db/           # Конфигурация базы данных
│   ├── features/         # Фичи приложения
│   └── shared/           # Общие компоненты и утилиты
│       ├── api/          # API клиент
│       └── ui/           # UI компоненты
├── public/               # Статические файлы
└── uploads/              # Загруженные файлы
```

## Технологии

- **Next.js 15** - React фреймворк с App Router
- **Prisma** - ORM для работы с базой данных
- **HeroUI** - библиотека UI компонентов
- **Tailwind CSS** - утилитарный CSS фреймворк
- **TypeScript** - типизация
- **pdf2pic** - конвертация PDF в изображения
- **Sharp** - обработка изображений

## Docker

Для запуска с помощью Docker см. [DOCKER.md](./DOCKER.md)
