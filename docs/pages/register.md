# Регистрация

Статус: реализовано.

Маршрут: `/register`.

Макет: [Penpot — «Авторизация»](http://localhost:9001/#/workspace?team-id=d44dd8b9-a609-81f1-8008-b4498719ca7a&file-id=d44dd8b9-a609-81f1-8008-b44bf6591236&page-id=ebae02f5-5eb9-80cc-8008-b44fe0d6e2ff), фреймы «Register — Desktop 1440» и «Register — Mobile 375».

## Поведение

- Поля: имя, email, пароль и повтор пароля; есть валидация и переключение видимости пароля.
- Отправка через `POST /auth/register`, отображение сообщения об успехе или ошибок API.
- Регистрация не создаёт сессию. Пользователь получает письмо и подтверждает адрес на
  [странице подтверждения email](email-verification.md).
- Доступны Google, Яндекс и переход ко [входу](login.md).

## Реализация

Страница: [`app/pages/register.vue`](../../app/pages/register.vue).
Общий каркас: [`AuthShell.vue`](../../app/components/auth/AuthShell.vue).
Доступ к действиям: [`useAuth.ts`](../../app/composables/useAuth.ts).
На сервере зарегистрированы `AuthController`, `RegisterHandler` и отправка письма подтверждения.

Состояние и действия авторизации: [`AuthStore`](../../app/stores/AuthStore.ts).
HTTP-запросы: [`AuthApi`](../../app/api/AuthApi.ts), зависящий от существующего `$api`.
[`useAuth()`](../../app/composables/useAuth.ts) предоставляет хранилище из плагина текущего Nuxt-приложения.
Пароли, коды и состояние форм остаются локальными на страницах.

## Ограничения

Клиентский токен reCAPTCHA не подключён. В режиме разработки сервер пропускает проверку;
для production защищённые запросы требуют настройки клиента reCAPTCHA.

Идентификатор сессии Codex: `01a26fad-af8c-7c40-ad96-fbe3d2ce9582`. Продолжить: `codex resume 01a26fad-af8c-7c40-ad96-fbe3d2ce9582`.
