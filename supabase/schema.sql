-- KAAM — Supabase schema
-- Run this once in the Supabase SQL editor for a new project.
-- Every business row is owned by a tutor and protected by Row Level Security.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  business_name text not null default 'My Tuition Centre',
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) between 2 and 120),
  class_level text not null,
  subject text not null default '',
  parent_name text not null default '',
  contact text not null default '',
  monthly_fee numeric(10, 2) not null default 0 check (monthly_fee >= 0),
  enrollment_date date not null default current_date,
  status text not null default 'active' check (status in ('active', 'inactive')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 2 and 120),
  subject text not null default '',
  class_level text not null default '',
  day_of_week smallint not null check (day_of_week between 0 and 6),
  start_time time not null,
  end_time time not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint classes_time_order check (end_time > start_time)
);

create table if not exists public.class_students (
  class_id uuid not null references public.classes (id) on delete cascade,
  student_id uuid not null references public.students (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (class_id, student_id)
);

create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  student_id uuid not null references public.students (id) on delete cascade,
  class_id uuid references public.classes (id) on delete set null,
  date date not null default current_date,
  status text not null check (status in ('present', 'absent', 'late')),
  created_at timestamptz not null default now(),
  constraint attendance_student_date_key unique (student_id, date)
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  student_id uuid not null references public.students (id) on delete cascade,
  month text not null check (month ~ '^[0-9]{4}-[0-9]{2}$'),
  amount numeric(10, 2) not null check (amount > 0),
  method text not null default 'cash' check (method in ('cash', 'upi', 'bank', 'other')),
  paid_on date not null default current_date,
  note text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  type text not null check (type in ('student', 'payment', 'attendance', 'class', 'system')),
  message text not null,
  created_at timestamptz not null default now()
);

create index if not exists students_user_idx on public.students (user_id);
create index if not exists students_user_status_idx on public.students (user_id, status);
create index if not exists classes_user_idx on public.classes (user_id);
create index if not exists class_students_user_idx on public.class_students (user_id);
create index if not exists attendance_user_date_idx on public.attendance (user_id, date desc);
create index if not exists attendance_student_idx on public.attendance (student_id);
create index if not exists payments_user_month_idx on public.payments (user_id, month);
create index if not exists payments_student_idx on public.payments (student_id);
create index if not exists activities_user_created_idx on public.activities (user_id, created_at desc);

-- Keep updated_at accurate.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists students_set_updated_at on public.students;
create trigger students_set_updated_at
  before update on public.students
  for each row execute function public.set_updated_at();

drop trigger if exists classes_set_updated_at on public.classes;
create trigger classes_set_updated_at
  before update on public.classes
  for each row execute function public.set_updated_at();

-- Create a profile whenever a tutor signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, business_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'business_name', 'My Tuition Centre')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.students enable row level security;
alter table public.classes enable row level security;
alter table public.class_students enable row level security;
alter table public.attendance enable row level security;
alter table public.payments enable row level security;
alter table public.activities enable row level security;

-- profiles
drop policy if exists "Tutors read their own profile" on public.profiles;
create policy "Tutors read their own profile"
  on public.profiles for select to authenticated
  using (auth.uid() = id);

drop policy if exists "Tutors update their own profile" on public.profiles;
create policy "Tutors update their own profile"
  on public.profiles for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Tutors insert their own profile" on public.profiles;
create policy "Tutors insert their own profile"
  on public.profiles for insert to authenticated
  with check (auth.uid() = id);

-- students
drop policy if exists "Tutors manage their own students" on public.students;
create policy "Tutors manage their own students"
  on public.students for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- classes
drop policy if exists "Tutors manage their own classes" on public.classes;
create policy "Tutors manage their own classes"
  on public.classes for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- class_students (link rows must belong to the tutor's own classes and students)
drop policy if exists "Tutors manage their own class students" on public.class_students;
create policy "Tutors manage their own class students"
  on public.class_students for all to authenticated
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.classes c
      where c.id = class_students.class_id and c.user_id = auth.uid()
    )
    and exists (
      select 1 from public.students s
      where s.id = class_students.student_id and s.user_id = auth.uid()
    )
  );

-- attendance
drop policy if exists "Tutors manage their own attendance" on public.attendance;
create policy "Tutors manage their own attendance"
  on public.attendance for all to authenticated
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.students s
      where s.id = attendance.student_id and s.user_id = auth.uid()
    )
    and (
      class_id is null
      or exists (
        select 1 from public.classes c
        where c.id = attendance.class_id and c.user_id = auth.uid()
      )
    )
  );

-- payments
drop policy if exists "Tutors manage their own payments" on public.payments;
create policy "Tutors manage their own payments"
  on public.payments for all to authenticated
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.students s
      where s.id = payments.student_id and s.user_id = auth.uid()
    )
  );

-- activities
drop policy if exists "Tutors read their own activity" on public.activities;
create policy "Tutors read their own activity"
  on public.activities for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Tutors write their own activity" on public.activities;
create policy "Tutors write their own activity"
  on public.activities for insert to authenticated
  with check (auth.uid() = user_id);

-- Ensure the authenticated role can use these tables (RLS still applies).
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.students to authenticated;
grant select, insert, update, delete on public.classes to authenticated;
grant select, insert, update, delete on public.class_students to authenticated;
grant select, insert, update, delete on public.attendance to authenticated;
grant select, insert, update, delete on public.payments to authenticated;
grant select, insert on public.activities to authenticated;
