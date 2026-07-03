create extension if not exists "pgcrypto";

create type public.message_delivery_state as enum ('sent', 'delivered', 'seen');
create type public.message_media_type as enum ('text', 'image', 'voice');
create type public.call_direction as enum ('incoming', 'outgoing', 'missed');
create type public.call_type as enum ('voice', 'video');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  username text unique,
  avatar_url text,
  phone text,
  email text,
  bio text default 'Hey there! I am using GARDAŞ',
  is_online boolean default false,
  last_seen_at timestamptz default now(),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  contact_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz default now(),
  unique (owner_id, contact_id),
  check (owner_id <> contact_id)
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.conversation_participants (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  last_read_at timestamptz,
  created_at timestamptz default now(),
  primary key (conversation_id, profile_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text,
  media_url text,
  media_type public.message_media_type default 'text',
  delivery_state public.message_delivery_state default 'sent',
  created_at timestamptz default now(),
  check (body is not null or media_url is not null or media_type = 'voice')
);

create table public.call_logs (
  id uuid primary key default gen_random_uuid(),
  caller_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  type public.call_type not null,
  direction public.call_direction not null,
  started_at timestamptz default now(),
  ended_at timestamptz
);

create table public.typing_events (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  updated_at timestamptz default now(),
  primary key (conversation_id, profile_id)
);

alter table public.profiles enable row level security;
alter table public.contacts enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_participants enable row level security;
alter table public.messages enable row level security;
alter table public.call_logs enable row level security;
alter table public.typing_events enable row level security;

create policy "Profiles are readable to authenticated users"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users insert their own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "Users update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users manage their contact list"
  on public.contacts for all
  to authenticated
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Participants can read conversations"
  on public.conversations for select
  to authenticated
  using (
    exists (
      select 1 from public.conversation_participants cp
      where cp.conversation_id = id and cp.profile_id = auth.uid()
    )
  );

create policy "Authenticated users can create conversations"
  on public.conversations for insert
  to authenticated
  with check (true);

create policy "Participants can read participant rows"
  on public.conversation_participants for select
  to authenticated
  using (
    exists (
      select 1 from public.conversation_participants cp
      where cp.conversation_id = conversation_id and cp.profile_id = auth.uid()
    )
  );

create policy "Users can add themselves to conversations"
  on public.conversation_participants for insert
  to authenticated
  with check (profile_id = auth.uid());

create policy "Users update their participant state"
  on public.conversation_participants for update
  to authenticated
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

create policy "Participants can read messages"
  on public.messages for select
  to authenticated
  using (
    exists (
      select 1 from public.conversation_participants cp
      where cp.conversation_id = messages.conversation_id and cp.profile_id = auth.uid()
    )
  );

create policy "Participants can send messages"
  on public.messages for insert
  to authenticated
  with check (
    sender_id = auth.uid()
    and exists (
      select 1 from public.conversation_participants cp
      where cp.conversation_id = messages.conversation_id and cp.profile_id = auth.uid()
    )
  );

create policy "Participants can update delivery state"
  on public.messages for update
  to authenticated
  using (
    exists (
      select 1 from public.conversation_participants cp
      where cp.conversation_id = messages.conversation_id and cp.profile_id = auth.uid()
    )
  );

create policy "Users read their call logs"
  on public.call_logs for select
  to authenticated
  using (auth.uid() = caller_id or auth.uid() = receiver_id);

create policy "Users create their outgoing call logs"
  on public.call_logs for insert
  to authenticated
  with check (auth.uid() = caller_id);

create policy "Participants manage typing state"
  on public.typing_events for all
  to authenticated
  using (
    profile_id = auth.uid()
    and exists (
      select 1 from public.conversation_participants cp
      where cp.conversation_id = typing_events.conversation_id and cp.profile_id = auth.uid()
    )
  )
  with check (
    profile_id = auth.uid()
    and exists (
      select 1 from public.conversation_participants cp
      where cp.conversation_id = typing_events.conversation_id and cp.profile_id = auth.uid()
    )
  );

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_touch_updated_at
before update on public.profiles
for each row execute function public.touch_updated_at();

create trigger conversations_touch_updated_at
before update on public.conversations
for each row execute function public.touch_updated_at();

create or replace function public.get_my_conversations()
returns table (
  id uuid,
  participant_id uuid,
  display_name text,
  username text,
  avatar_url text,
  phone text,
  email text,
  bio text,
  last_seen_at timestamptz,
  is_online boolean,
  last_message text,
  last_message_at timestamptz,
  unread_count integer,
  delivery_state public.message_delivery_state
)
language sql
security definer
set search_path = public
as $$
  select
    c.id,
    other_profile.id as participant_id,
    other_profile.display_name,
    other_profile.username,
    other_profile.avatar_url,
    other_profile.phone,
    other_profile.email,
    other_profile.bio,
    other_profile.last_seen_at,
    other_profile.is_online,
    case
      when last_message.media_type = 'voice' then 'Voice message'
      when last_message.media_type = 'image' then 'Photo'
      else last_message.body
    end as last_message,
    last_message.created_at as last_message_at,
    (
      select count(*)::integer
      from public.messages unread_messages
      where unread_messages.conversation_id = c.id
        and unread_messages.sender_id <> auth.uid()
        and unread_messages.created_at > coalesce(me_participant.last_read_at, 'epoch'::timestamptz)
    ) as unread_count,
    last_message.delivery_state
  from public.conversations c
  join public.conversation_participants me_participant
    on me_participant.conversation_id = c.id
   and me_participant.profile_id = auth.uid()
  join public.conversation_participants other_participant
    on other_participant.conversation_id = c.id
   and other_participant.profile_id <> auth.uid()
  join public.profiles other_profile
    on other_profile.id = other_participant.profile_id
  left join lateral (
    select m.body, m.media_type, m.delivery_state, m.created_at
    from public.messages m
    where m.conversation_id = c.id
    order by m.created_at desc
    limit 1
  ) last_message on true
  order by coalesce(last_message.created_at, c.updated_at, c.created_at) desc;
$$;

create or replace function public.create_direct_conversation(contact_profile_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  existing_conversation_id uuid;
  new_conversation_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  if contact_profile_id = auth.uid() then
    raise exception 'Cannot start a chat with yourself';
  end if;

  select cp1.conversation_id
    into existing_conversation_id
  from public.conversation_participants cp1
  join public.conversation_participants cp2
    on cp2.conversation_id = cp1.conversation_id
  where cp1.profile_id = auth.uid()
    and cp2.profile_id = contact_profile_id
    and (
      select count(*)
      from public.conversation_participants cp_count
      where cp_count.conversation_id = cp1.conversation_id
    ) = 2
  limit 1;

  if existing_conversation_id is not null then
    return existing_conversation_id;
  end if;

  insert into public.conversations default values
  returning id into new_conversation_id;

  insert into public.conversation_participants (conversation_id, profile_id)
  values
    (new_conversation_id, auth.uid()),
    (new_conversation_id, contact_profile_id);

  return new_conversation_id;
end;
$$;

create or replace function public.mark_conversation_read(target_conversation_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  update public.conversation_participants
     set last_read_at = now()
   where conversation_id = target_conversation_id
     and profile_id = auth.uid();
end;
$$;

grant execute on function public.get_my_conversations() to authenticated;
grant execute on function public.create_direct_conversation(uuid) to authenticated;
grant execute on function public.mark_conversation_read(uuid) to authenticated;

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('chat-media', 'chat-media', false)
on conflict (id) do nothing;

create policy "Users upload their own avatars"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Public avatars are readable"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'avatars');

create policy "Participants upload chat media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'chat-media');

create policy "Authenticated users read chat media"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'chat-media');
