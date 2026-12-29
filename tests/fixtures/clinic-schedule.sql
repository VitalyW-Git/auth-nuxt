-- Минимальные данные для ручной проверки /clinic/schedule в локальной БД.
-- В fixture_user_id укажите id существующего пользователя из GET /users/profile.
-- Выполняется пользователем в SQL-редакторе своего клиента PostgreSQL.
-- Блок DO сохраняет все данные одной транзакцией; при ошибке изменения откатываются.

DO $fixture$
DECLARE
	fixture_user_id uuid := '00000000-0000-0000-0000-000000000000';
	fixture_clinic_id uuid := '86c9ce87-6f8c-498d-ac8e-301d147965ab';
	fixture_member_id uuid := 'c721c691-1546-4559-84df-b32b0c1db174';
	fixture_service_id uuid := '43138d26-20f7-4e16-a720-cdd60131214e';
	fixture_doctor_ids uuid[] := ARRAY[
		'2c5fbde6-552f-4d58-bcdf-1a9ff2d1f6b6'::uuid,
		'27ee7ce8-e2a7-45bb-a430-406534715f2c'::uuid
	];
	doctor_index integer;
	iso_weekday integer;
BEGIN
	IF NOT EXISTS (SELECT 1 FROM public.users WHERE id = fixture_user_id) THEN
		RAISE EXCEPTION 'Замените fixture_user_id на id существующего аккаунта из GET /users/profile';
	END IF;

	IF EXISTS (SELECT 1 FROM public.clinics WHERE id = fixture_clinic_id) THEN
		RAISE EXCEPTION 'Тестовая клиника уже создана. Повторно выполнять файл не требуется';
	END IF;

	INSERT INTO public.clinics (id, name, timezone)
	VALUES (fixture_clinic_id, 'Тестовая клиника — расписание', 'Europe/Moscow');

	INSERT INTO public.clinic_members (id, clinic_id, user_id, role)
	VALUES (fixture_member_id, fixture_clinic_id, fixture_user_id, 'ADMIN');

	INSERT INTO public.doctors (id, clinic_id, full_name, specialty, sort_order)
	VALUES
		(fixture_doctor_ids[1], fixture_clinic_id, 'Иванова Мария', 'Терапевт', 0),
		(fixture_doctor_ids[2], fixture_clinic_id, 'Петров Алексей', 'Хирург', 1);

	INSERT INTO public.clinic_services (id, clinic_id, name, duration_minutes)
	VALUES (fixture_service_id, fixture_clinic_id, 'Тестовая консультация', 60);

	FOR doctor_index IN 1..2 LOOP
		FOR iso_weekday IN 1..7 LOOP
			INSERT INTO public.doctor_working_hours (id, doctor_id, weekday, start_time, end_time)
			VALUES
				(
					('b2c4ef90-6e15-4f4b-9ea1-' || lpad((doctor_index * 100 + iso_weekday * 10 + 1)::text, 12, '0'))::uuid,
					fixture_doctor_ids[doctor_index], iso_weekday, TIME '09:00', TIME '13:00'
				),
				(
					('b2c4ef90-6e15-4f4b-9ea1-' || lpad((doctor_index * 100 + iso_weekday * 10 + 2)::text, 12, '0'))::uuid,
					fixture_doctor_ids[doctor_index], iso_weekday, TIME '14:00', TIME '18:00'
				);
		END LOOP;
	END LOOP;

	RAISE NOTICE 'Создана клиника «Тестовая клиника — расписание». Откройте /clinic/schedule под выбранным аккаунтом';
END;
$fixture$;
