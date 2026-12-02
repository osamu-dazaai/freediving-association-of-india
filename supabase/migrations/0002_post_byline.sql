-- =============================================================================
-- Article bylines. Articles are licensed CC BY 4.0 and credit their author, but
-- the blog renders with the anon key, which cannot read profiles (0005). This
-- returns the author's name and nothing else, and only for a published post.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.post_byline(p_slug text)
RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT nullif(btrim(pr.full_name), '')
  FROM public.posts p
  JOIN public.profiles pr ON pr.id = p.author_id
  WHERE p.slug = p_slug AND p.is_published;
$$;

REVOKE EXECUTE ON FUNCTION public.post_byline(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.post_byline(text) TO anon, authenticated;
