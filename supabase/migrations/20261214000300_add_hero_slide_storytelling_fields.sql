ALTER TABLE public.slider_slides
  ADD COLUMN subtitle TEXT NOT NULL DEFAULT '',
  ADD COLUMN food_image TEXT,
  ADD COLUMN floating_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN secondary_cta_text TEXT NOT NULL DEFAULT '',
  ADD COLUMN secondary_cta_link TEXT NOT NULL DEFAULT '',
  ADD COLUMN text_color TEXT NOT NULL DEFAULT '#ffffff',
  ADD COLUMN background_color TEXT NOT NULL DEFAULT '#102c24',
  ADD COLUMN animation_settings JSONB NOT NULL
    DEFAULT '{"rotation": 14, "tilt": 8, "scale": 1.06, "parallax": 1, "transition": 0.65}'::jsonb;
