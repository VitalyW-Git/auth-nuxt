# Восстановление пароля

Статус: реализовано.

Маршрут: `/auth/reset-password`.

Макет: [Penpot — «Авторизация»](http://localhost:9001/#/workspace?team-id=d44dd8b9-a609-81f1-8008-b4498719ca7a&file-id=d44dd8b9-a609-81f1-8008-b44bf6591236&page-id=ebae02f5-5eb9-80cc-8008-b44fe0d6e2ff), фреймы Reset password — Request и Reset password — Email sent, включая Mobile 375.

## Поведение

- Форма email с валидацией вызывает `POST /auth/password-recovery/reset`.
- После успешного ответа форма сменяется состоянием «Проверьте почту» с указанным адресом.
- Доступны повторная отправка письма и возврат ко входу.
- Ошибки API отображаются и в форме, и после первой отправки.
- Ссылка из письма открывает [новый пароль](new-password.md).

## Реализация

Страница: [`app/pages/auth/reset-password.vue`](../../app/pages/auth/reset-password.vue).
Действие: `requestPasswordReset` в [`useAuth.ts`](../../app/composables/useAuth.ts).
Серверный `PasswordRecoveryController` вызывает `RequestPasswordResetHandler`.
Одинаковый успешный ответ для существующего и неизвестного email не раскрывает наличие аккаунта.

Состояние и действия авторизации: [`AuthStore`](../../app/stores/AuthStore.ts).
HTTP-запросы: [`AuthApi`](../../app/api/AuthApi.ts), зависящий от существующего `$api`.
[`useAuth()`](../../app/composables/useAuth.ts) предоставляет хранилище из плагина текущего Nuxt-приложения.
Пароли, коды и состояние форм остаются локальными на страницах.

## Ограничения

Доставка письма зависит от SMTP. Клиентский токен reCAPTCHA для production пока не подключён.

Идентификатор сессии Codex: `01a26fad-af8c-7c40-ad96-fbe3d2ce9582`. Продолжить: `codex resume 01a26fad-af8c-7c40-ad96-fbe3d2ce9582`.
