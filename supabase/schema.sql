create table attendance (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  photo_path text not null,
  checked_in_at timestamptz not null default now()
);
alter table attendance enable row level security;
revoke all on attendance from anon, authenticated;
grant select on attendance to authenticated;
-- the app can only send the photo path, so the database sets the user and time
grant insert (photo_path) on attendance to authenticated;
create policy "read own" on attendance for select to authenticated using (auth.uid() = user_id);
create policy "add own" on attendance for insert to authenticated
  with check (auth.uid() = user_id and split_part(photo_path, '/', 1) = auth.uid()::text);

insert into storage.buckets (id, name, public) values ('checkins', 'checkins', false);
create policy "upload own photo" on storage.objects for insert to authenticated
  with check (bucket_id = 'checkins' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "read own photo" on storage.objects for select to authenticated
  using (bucket_id = 'checkins' and (storage.foldername(name))[1] = auth.uid()::text);
