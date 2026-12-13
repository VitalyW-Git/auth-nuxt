# Подтверждение email

Статус: реализовано.

Маршрут: `/auth/new-verification?token=…`.

Отдельного фрейма этой страницы в проверенной структуре Penpot нет. Страница необходима
для завершения регистрации по ссылке из письма.

## Поведение

- При открытии читает токен из URL и вызывает `POST /auth/email-confirmation`.
- Во время запроса показывает индикатор проверки ссылки.
- При успехе сохраняет пользователя в состоянии приложения и переходит на `/dashboard/settings`;
  сервер создаёт сессию.
- При отсутствии токена или ошибке API показывает сообщение и кнопку перехода ко входу.

## Реализация

Страница: [`app/pages/auth/new-verification.vue`](../../app/pages/auth/new-verification.vue).
Действие: `confirmEmail` в [`useAuth.ts`](../../app/composables/useAuth.ts).
На сервере есть `EmailConfirmationController`, `ConfirmEmailHandler` и шаблон письма со ссылкой.
Интерфейс использует отдельную карточку Vuetify, без общего каркаса `AuthShell`.

Состояние и действия авторизации: [`AuthStore`](../../app/stores/AuthStore.ts).
HTTP-запросы: [`AuthApi`](../../app/api/AuthApi.ts), зависящий от существующего `$api`.
[`useAuth()`](../../app/composables/useAuth.ts) предоставляет хранилище из плагина текущего Nuxt-приложения.
Пароли, коды и состояние форм остаются локальными на страницах.

Идентификатор сессии Codex: `01a26fad-af8c-7c40-ad96-fbe3d2ce9582`. Продолжить: `codex resume 01a26fad-af8c-7c40-ad96-fbe3d2ce9582`.
