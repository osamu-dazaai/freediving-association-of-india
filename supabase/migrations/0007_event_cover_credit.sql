-- =============================================================================
-- Credit line for an event's cover photo. Photos on the site are not ours to
-- use uncredited (e.g. Flashbulbzz for Namaste World Apnea India 2026), so a
-- card that shows cover_image must also show who took it. Added 2026-12-04.
-- =============================================================================

ALTER TABLE public.events ADD COLUMN IF NOT EXISTS cover_credit text;
COMMENT ON COLUMN public.events.cover_credit IS 'Shown under cover_image, e.g. ''Photo: Flashbulbzz''.';
