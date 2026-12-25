-- Imagens das questões no armazenamento do Supabase: "imagens/figuras/..." e "imagens/desenhos/...".
-- Qualquer um lê pelo endereço; ninguém lista nem envia pelo site. O envio é do pipeline ("banco imagens").
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('imagens', 'imagens', true, 5242880, array['image/png'])
on conflict (id) do nothing;

create table private.imagem (            -- o que já foi enviado, para mandar só o que mudou
  nome       text primary key,           -- figuras/fuvest-2024-q12-1.png
  sha256     text not null,
  enviada_em timestamptz not null default now()
);
