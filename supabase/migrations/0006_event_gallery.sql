-- =============================================================================
-- Events can carry a cover photo and a link to their photo page, so a past
-- event's card shows a picture and "See the photos" instead of a stale
-- "Learn more". Both are optional; events without them render as before.
-- Added 2026-12-03 for Namaste World Apnea India 2026.
-- =============================================================================

ALTER TABLE public.events ADD COLUMN IF NOT EXISTS cover_image text;
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS gallery_url text;

COMMENT ON COLUMN public.events.cover_image IS 'Path of a site-hosted image (e.g. /photos/...) shown on the event card.';
COMMENT ON COLUMN public.events.gallery_url IS 'Site path of the event''s photo page.';
