# Запуск с Docker

## Требования

- Docker 20+
- Docker Compose 2+

## Быстрый старт

### 1. С помощью Docker Compose (рекомендуется)

```bash
# Создайте файл .env с переменными окружения
cp .env.example .env

# Отредактируйте .env при необходимости
# DATABASE_URL и NEXT_PUBLIC_API_URL уже настроены в docker-compose.yml

# Запустите приложение
docker-compose up -d

# Выполните миграции базы данных
docker-compose exec app npx prisma migrate deploy --schema=/app/src/entities/Db/model/schema.prisma
```

Приложение будет доступно по адресу [http://localhost:3000](http://localhost:3000)

### 2. С помощью Docker (без compose)

```bash
# Соберите образ
docker build -t carrot-lens .

# Создайте директории для данных
mkdir -p data uploads

# Запустите контейнер
docker run -d \
  --name carrot-lens \
  -p 3000:3000 \
  -e DATABASE_URL="file:/app/data/prod.db" \
  -e NEXT_PUBLIC_API_URL="http://localhost:3000" \
  -v $(pwd)/data:/app/data \
  -v $(pwd)/uploads:/app/uploads \
  carrot-lens

# Выполните миграции базы данных
docker exec carrot-lens npx prisma migrate deploy --schema=/app/src/entities/Db/model/schema.prisma
```

## Управление контейнером

### Docker Compose

```bash
# Запуск
docker-compose up -d

# Остановка
docker-compose down

# Просмотр логов
docker-compose logs -f

# Перезапуск
docker-compose restart

# Пересборка образа
docker-compose up -d --build
```

### Docker

```bash
# Запуск остановленного контейнера
docker start carrot-lens

# Остановка
docker stop carrot-lens

# Удаление контейнера
docker rm carrot-lens

# Просмотр логов
docker logs -f carrot-lens

# Перезапуск
docker restart carrot-lens
```

## Переменные окружения

Вы можете настроить переменные окружения в `docker-compose.yml` или передать их через `-e` флаг:

- `DATABASE_URL` - путь к базе данных SQLite (например: `file:/app/data/prod.db`)
- `NEXT_PUBLIC_API_URL` - URL для API запросов (например: `http://localhost:3000`)

## Тома (Volumes)

### Важные директории:

- `./data` - база данных SQLite
- `./uploads` - загруженные файлы и изображения

Эти директории монтируются как тома, чтобы данные сохранялись при перезапуске контейнера.

## Миграции базы данных

После первого запуска или при изменении схемы базы данных выполните:

```bash
# С Docker Compose
docker-compose exec app npx prisma migrate deploy --schema=/app/src/entities/Db/model/schema.prisma

# С Docker
docker exec carrot-lens npx prisma migrate deploy --schema=/app/src/entities/Db/model/schema.prisma
```

## Отладка

### Вход в контейнер

```bash
# С Docker Compose
docker-compose exec app sh

# С Docker
docker exec -it carrot-lens sh
```

### Просмотр структуры базы данных

```bash
# С Docker Compose
docker-compose exec app npx prisma studio --schema=/app/src/entities/Db/model/schema.prisma

# С Docker
docker exec -it carrot-lens npx prisma studio --schema=/app/src/entities/Db/model/schema.prisma
```

## Production настройки

Для production рекомендуется:

1. Использовать более надежную базу данных (PostgreSQL, MySQL)
2. Настроить reverse proxy (nginx) для обработки SSL
3. Настроить резервное копирование томов
4. Ограничить ресурсы контейнера:

```yaml
services:
  app:
    # ... остальные настройки
    deploy:
      resources:
        limits:
          cpus: "2"
          memory: 2G
        reservations:
          cpus: "1"
          memory: 512M
```

## Устранение неполадок

### Ошибка подключения к базе данных

Убедитесь, что директория `data` существует и доступна для записи:

```bash
mkdir -p data uploads
chmod 755 data uploads
```

### Проблемы с правами доступа

Если возникают проблемы с правами доступа к файлам:

```bash
sudo chown -R 1001:1001 data uploads
```

### Контейнер не запускается

Проверьте логи:

```bash
docker-compose logs app
# или
docker logs carrot-lens
```
