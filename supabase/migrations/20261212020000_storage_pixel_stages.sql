-- Privater Bucket für berechnete Pixel-Stufen (nur Server-Zugriff mit Secret Key).
do $$
begin
  if exists (select 1 from information_schema.schemata where schema_name = 'storage') then
    insert into storage.buckets (id, name, public)
    values ('pixel-stages', 'pixel-stages', false)
    on conflict (id) do nothing;
  end if;
end $$;
