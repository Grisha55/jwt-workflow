# JWT Workflow

Мини-проект на TypeScript, демонстрирующий ручную реализацию работы с JWT (JSON Web Token) без использования сторонних библиотек (вроде `jsonwebtoken`).

Проект показывает, как устроен JWT изнутри:
- Кодирование заголовка (Header) и полезной нагрузки (Payload) в формат **Base64Url**.
- Генерация криптографической подписи по алгоритму **HMAC-SHA256** с использованием встроенного модуля Node.js `crypto`.
- Проверка подписи и срока действия токена (expiration time).
- Извлечение данных из payload.

## 📋 Требования

Для запуска проекта вам понадобится:
- **Node.js** (рекомендуется версия 18 или выше, в проекте использовалась 26.x).
- **npm** (устанавливается вместе с Node.js).

## 🚀 Установка и запуск

1. **Клонируйте репозиторий** (если проект еще не скачан):
   ```bash
   git clone https://github.com/Grisha55/jwt-workflow.git
   cd jwt-workflow
   ```

2. **Установите зависимости:**
   ```bash
   npm install
   (Будут установлены @types/node и tsx для запуска TypeScript).
   ```

3. **Запустите тестовый пример:**
   ```bash
   npm start
   ```

## 🖥️ Ожидаемый вывод

При успешном запуске вы должны увидеть в консоли примерно следующее:

```text
Created Token eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEyMywidXNlcm5hbWUiOiJncmVnb3J5X3ZpbiIsImlhdCI6MTcwMDAwMDAwMCwiZXhwIjoxNzAwMDAzNjAwfQ.<signature>
Token is valid: true
Decoded payload: { userId: 123, username: 'gregory_vin', iat: ..., exp: ... }
```

## 🧠 Как это работает
1. createToken(payload, expiresIn):
  - Формирует заголовок { alg: 'HS256', typ: 'JWT' }.
  - Добавляет к payload поля iat (время выпуска) и exp (время истечения).
  - Кодирует Header и Payload в Base64Url.
  - Создаёт подпись HMAC-SHA256 от строки header.payload с помощью секретного ключа.
  - Возвращает токен в формате header.payload.signature.

2. verifyToken(token):
  - Разбивает токен на три части.
  - Заново вычисляет подпись и сравнивает с той, что в токене.
  - Проверяет поле exp (не истёк ли токен).
  - Возвращает true/false.

3. getPayload(token):
  - Декодирует Base64Url и парсит JSON, возвращая полезную нагрузку (или null при ошибке).
