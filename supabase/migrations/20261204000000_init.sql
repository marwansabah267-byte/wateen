-- وتين: الجداول الأساسية مع سياسات أمان على مستوى الصفوف (RLS).
-- الكتابة على الحجوزات تتم فقط عبر Edge Functions بمفتاح الخدمة، حتى لا يستطيع العميل تعديل الأسعار أو حالة الدفع.

create table public.bookings (
  id                  text primary key check (id ~ '^WT-[0-9]{6}-[0-9]{5}$'),
  user_id             uuid not null references auth.users (id) on delete cascade,
  item_ids            text[] not null check (cardinality(item_ids) between 1 and 20),
  item_names          text[] not null,
  visit_date          date not null,
  visit_hour          smallint check (visit_hour between 6 and 22),
  express             boolean not null default false,
  time_label          text not null,
  city                text not null,
  district            text not null,
  street              text not null,
  address_type        text not null default 'home' check (address_type in ('home', 'work', 'other')),
  access_note         text check (char_length(access_note) <= 200),
  lat                 double precision,
  lng                 double precision,
  patient_name        text not null check (char_length(patient_name) between 5 and 80),
  patient_phone       text not null check (patient_phone ~ '^05[0-9]{8}$'),
  patient_age         smallint not null check (patient_age between 0 and 120),
  patient_gender      text not null check (patient_gender in ('m', 'f')),
  national_id         text check (national_id ~ '^[12][0-9]{9}$'),
  medical_notes       text check (char_length(medical_notes) <= 400),
  same_gender         boolean not null default false,
  payment_method      text not null check (payment_method in ('mada', 'apple', 'card', 'cash')),
  coupon              text check (coupon in ('WATEEN15', 'FIRST50')),
  subtotal            numeric(10, 2) not null,
  collection_fee      numeric(10, 2) not null default 0,
  express_fee         numeric(10, 2) not null default 0,
  discount            numeric(10, 2) not null default 0,
  vat                 numeric(10, 2) not null,
  total               numeric(10, 2) not null check (total >= 0),
  fasting_hours       smallint not null default 0,
  status              text not null default 'pending_payment'
                        check (status in ('pending_payment', 'confirmed', 'cancelled', 'completed')),
  payment_status      text not null default 'unpaid'
                        check (payment_status in ('unpaid', 'paid', 'failed', 'pay_on_visit')),
  provider_invoice_id text unique,
  payment_url         text,
  paid_at             timestamptz,
  created_at          timestamptz not null default now()
);

-- لفحص السعة: عدد الحجوزات النشطة لكل مدينة/يوم/ساعة
create index bookings_slot_idx on public.bookings (city, visit_date, visit_hour) where status <> 'cancelled';
create index bookings_user_idx on public.bookings (user_id, created_at desc);

alter table public.bookings enable row level security;

-- المستخدم (بما فيه المجهول) يقرأ حجوزاته فقط. لا توجد سياسات insert/update/delete للعميل.
create policy "bookings: read own"
  on public.bookings for select
  to authenticated
  using (user_id = (select auth.uid()));

create table public.callback_requests (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name       text not null check (char_length(name) between 2 and 80),
  phone      text not null check (phone ~ '^05[0-9]{8}$'),
  preferred  text not null check (preferred in ('now', 'morning', 'evening')),
  topic      text check (char_length(topic) <= 300),
  created_at timestamptz not null default now()
);

alter table public.callback_requests enable row level security;

create policy "callbacks: insert own"
  on public.callback_requests for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy "callbacks: read own"
  on public.callback_requests for select
  to authenticated
  using (user_id = (select auth.uid()));
