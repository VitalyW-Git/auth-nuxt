# Новый пароль

Статус: реализовано.

Маршрут: `/auth/new-password?token=…`.

Макет: [Penpot — «Авторизация»](http://localhost:9001/#/workspace?team-id=d44dd8b9-a609-81f1-8008-b4498719ca7a&file-id=d44dd8b9-a609-81f1-8008-b44bf6591236&page-id=ebae02f5-5eb9-80cc-8008-b44fe0d6e2ff), фреймы New password, New password — Success и New password — Token expired, включая Mobile 375.

## Поведение

- Получает токен из ссылки, принимает пароль длиной от шести символов, позволяет показать пароль.
- Отправляет `POST /auth/password-recovery/new/:token`.
- После успеха показывает «Пароль изменён» и кнопку входа; автоматического входа нет.
- При отсутствии, неизвестном или истёкшем токене предлагает запросить новую ссылку.
- Ошибки валидации отображаются рядом с формой через общий блок ошибок API.

## Реализация

Страница: [`app/pages/auth/new-password.vue`](../../app/pages/auth/new-password.vue).
Действие: `resetPassword` в [`useAuth.ts`](../../app/composables/useAuth.ts).
На сервере есть `PasswordRecoveryController` и `ResetPasswordHandler`.

Состояние и действия авторизации: [`AuthStore`](../../app/stores/AuthStore.ts).
HTTP-запросы: [`AuthApi`](../../app/api/AuthApi.ts), зависящий от существующего `$api`.
[`useAuth()`](../../app/composables/useAuth.ts) предоставляет хранилище из плагина текущего Nuxt-приложения.
Пароли, коды и состояние форм остаются локальными на страницах.

## Ограничения

Клиентский токен reCAPTCHA для production пока не подключён.

Идентификатор сессии Codex: `01a26fad-af8c-7c40-ad96-fbe3d2ce9582`. Продолжить: `codex resume 01a26fad-af8c-7c40-ad96-fbe3d2ce9582`.
