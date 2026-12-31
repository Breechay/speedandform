-- Coach-owned originals. No public URLs or athlete record dependencies.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('coach-studio','coach-studio',false,52428800,array['video/mp4','video/quicktime','video/webm']);

create table public.coach_videos (
 owner uuid not null default auth.uid() references auth.users(id),
 digest text not null check (digest ~ '^[a-f0-9]{64}$'),
 filename text not null check (length(filename) between 1 and 255),
 title text not null check (length(trim(title)) between 1 and 120),
 caption text not null default '' check(length(caption)<=5000),
 note text not null default '' check(length(note)<=500),
 kind text not null check(kind in ('Story','Reel','Video')),
 state text not null default 'Draft' check(state in ('Draft','Ready','Posted')),
 poster text not null default '' check(length(poster)<180000),
 seconds integer not null check(seconds>=0),
 bytes bigint not null check(bytes between 1 and 52428800),
 revision integer not null default 1,
 created_at timestamptz not null default now(),
 primary key(owner,digest)
);
alter table public.coach_videos enable row level security;
revoke all on public.coach_videos from public,anon,authenticated;
grant select,insert,update(title,caption,note,state,kind,revision) on public.coach_videos to authenticated;
create policy studio_private on public.coach_videos for all to authenticated
 using (owner=(select auth.uid()) and exists(select 1 from public.athlete_memberships where user_id=(select auth.uid()) and role='coach' and status='active'));

create policy studio_read on storage.objects for select to authenticated
 using (bucket_id='coach-studio' and split_part(name,'/',1)=(select auth.uid())::text
 and exists(select 1 from public.athlete_memberships where user_id=(select auth.uid()) and role='coach' and status='active'));
create policy studio_upload on storage.objects for insert to authenticated
 with check (bucket_id='coach-studio' and split_part(name,'/',1)=(select auth.uid())::text
 and name ~ '^[0-9a-f-]+/[0-9a-f]{64}$'
 and exists(select 1 from public.athlete_memberships where user_id=(select auth.uid()) and role='coach' and status='active'));
