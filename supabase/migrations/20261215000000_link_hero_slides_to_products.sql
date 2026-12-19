alter table public.slider_slides
  add column if not exists product_id uuid
  references public.products(id) on delete set null;

create index if not exists slider_slides_product_id_idx
  on public.slider_slides(product_id);
