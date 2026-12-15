ALTER TABLE public.slider_slides
  ADD COLUMN supporting_heading TEXT NOT NULL DEFAULT '',
  ADD COLUMN pattern_style TEXT NOT NULL DEFAULT 'seigaiha';

ALTER TABLE public.slider_slides
  ALTER COLUMN background_color
  SET DEFAULT 'linear-gradient(135deg, #22040c 0%, #5b0d1b 42%, #8c1929 65%, #1b050b 100%)';

UPDATE public.slider_slides
SET background_color =
  'linear-gradient(135deg, #22040c 0%, #5b0d1b 42%, #8c1929 65%, #1b050b 100%)'
WHERE background_color = '#102c24';

NOTIFY pgrst, 'reload schema';
