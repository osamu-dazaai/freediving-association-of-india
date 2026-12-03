-- =============================================================================
-- Secret-ballot elections. Built 2026-12-03 for the Head / VP of Safety vote.
--
-- An election differs from a poll in three ways:
--
-- 1. Secret. No row ever links a person to a choice. Casting a vote writes a
--    receipt (who has voted) and increments a per-candidate counter (how many
--    votes), in one transaction, and nothing else. There is no ballot row to
--    trace, so not even an admin with database access can see who voted for
--    whom. poll_votes, which stores voter + choice together, is closed to
--    elections.
-- 2. Restricted. Only the people on the election's electorate may vote, each
--    exactly once (the receipt's primary key enforces it).
-- 3. Sealed. Counts are unreadable while voting is open, admins included;
--    election_results() answers only once ends_at has passed.
--
-- `seats` names the positions in rank order: the most votes fills seats[1],
-- the next seats[2]. A tie on a seat boundary is reported, not resolved here;
-- the committee settles it.
-- =============================================================================

ALTER TABLE public.polls ADD COLUMN IF NOT EXISTS seats text[] NOT NULL DEFAULT '{}';

CREATE TABLE IF NOT EXISTS public.poll_electorate (
  poll_id uuid NOT NULL REFERENCES public.polls(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  PRIMARY KEY (poll_id, user_id)
);

-- Deliberately no timestamp: it would let someone line receipts up against
-- the order counters changed.
CREATE TABLE IF NOT EXISTS public.poll_receipts (
  poll_id  uuid NOT NULL REFERENCES public.polls(id) ON DELETE CASCADE,
  voter_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  PRIMARY KEY (poll_id, voter_id)
);

CREATE TABLE IF NOT EXISTS public.election_counts (
  poll_id uuid    NOT NULL REFERENCES public.polls(id) ON DELETE CASCADE,
  choice  text    NOT NULL,
  votes   integer NOT NULL DEFAULT 0 CHECK (votes >= 0),
  PRIMARY KEY (poll_id, choice)
);

ALTER TABLE public.poll_electorate ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.poll_receipts   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.election_counts ENABLE ROW LEVEL SECURITY;

-- You can see whether you are on an electorate; admins see the whole list.
DROP POLICY IF EXISTS "electorate: own row or admin" ON public.poll_electorate;
CREATE POLICY "electorate: own row or admin" ON public.poll_electorate
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR is_admin_or_president());

-- You can see that you have voted, never what. Admins can count turnout.
DROP POLICY IF EXISTS "receipts: own row or admin" ON public.poll_receipts;
CREATE POLICY "receipts: own row or admin" ON public.poll_receipts
  FOR SELECT TO authenticated
  USING (voter_id = auth.uid() OR is_admin_or_president());

-- election_counts has no policy at all: only the functions below touch it.

REVOKE ALL ON public.poll_electorate, public.poll_receipts, public.election_counts
  FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.poll_electorate, public.poll_receipts TO authenticated;

-- Polls keep using poll_votes; elections must not, or a ballot would be
-- stored next to its voter.
DROP POLICY IF EXISTS votes_insert ON public.poll_votes;
CREATE POLICY votes_insert ON public.poll_votes
  FOR INSERT TO authenticated
  WITH CHECK (
    voter_id = auth.uid()
    AND EXISTS (SELECT 1 FROM public.profiles
                WHERE id = auth.uid()
                  AND role IN ('admin', 'president', 'foundational_member'))
    AND EXISTS (SELECT 1 FROM public.polls
                WHERE id = poll_votes.poll_id AND type = 'poll'));

-- -----------------------------------------------------------------------------
-- create_election: one call, so a half-created election (poll without its
-- electorate) cannot exist. Each voter gets a notification.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_election(
  p_title text, p_description text, p_seats text[], p_candidates text[],
  p_ends_at timestamptz, p_voter_ids uuid[]
)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_poll uuid;
  v_candidates text[];
BEGIN
  IF NOT is_admin_or_president() THEN
    RAISE EXCEPTION 'only an admin or president can create an election' USING ERRCODE = '42501';
  END IF;

  SELECT array_agg(DISTINCT btrim(c)) INTO v_candidates
  FROM unnest(p_candidates) c WHERE btrim(c) <> '';

  IF btrim(coalesce(p_title, '')) = '' THEN RAISE EXCEPTION 'title is required'; END IF;
  IF coalesce(array_length(v_candidates, 1), 0) < 2 THEN RAISE EXCEPTION 'at least two candidates are required'; END IF;
  IF coalesce(array_length(p_seats, 1), 0) < 1 THEN RAISE EXCEPTION 'at least one position is required'; END IF;
  IF array_length(p_seats, 1) >= array_length(v_candidates, 1) THEN
    RAISE EXCEPTION 'there must be more candidates than positions';
  END IF;
  IF coalesce(array_length(p_voter_ids, 1), 0) < 1 THEN RAISE EXCEPTION 'at least one voter is required'; END IF;
  IF p_ends_at <= now() THEN RAISE EXCEPTION 'closing time must be in the future'; END IF;

  INSERT INTO polls (title, description, type, options, seats, ends_at, created_by)
  VALUES (btrim(p_title), coalesce(btrim(p_description), ''), 'election',
          v_candidates, p_seats, p_ends_at, auth.uid())
  RETURNING id INTO v_poll;

  INSERT INTO poll_electorate (poll_id, user_id)
  SELECT DISTINCT v_poll, u FROM unnest(p_voter_ids) u;

  INSERT INTO election_counts (poll_id, choice, votes)
  SELECT v_poll, c, 0 FROM unnest(v_candidates) c;

  INSERT INTO notifications (user_id, type, payload)
  SELECT DISTINCT u, 'election_open',
         jsonb_build_object('poll_id', v_poll, 'title', btrim(p_title), 'ends_at', p_ends_at)
  FROM unnest(p_voter_ids) u;

  RETURN v_poll;
END;
$$;

-- -----------------------------------------------------------------------------
-- cast_ballot: the only way to vote in an election.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.cast_ballot(p_poll_id uuid, p_choice text)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_poll polls%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'sign in to vote' USING ERRCODE = '42501'; END IF;

  SELECT * INTO v_poll FROM polls WHERE id = p_poll_id;
  IF NOT FOUND OR v_poll.type <> 'election' THEN RAISE EXCEPTION 'no such election'; END IF;
  IF now() >= v_poll.ends_at THEN RAISE EXCEPTION 'voting has closed'; END IF;
  IF NOT (p_choice = ANY (v_poll.options)) THEN RAISE EXCEPTION 'not a candidate in this election'; END IF;
  IF NOT EXISTS (SELECT 1 FROM poll_electorate WHERE poll_id = p_poll_id AND user_id = auth.uid()) THEN
    RAISE EXCEPTION 'you are not on the voter list for this election' USING ERRCODE = '42501';
  END IF;

  BEGIN
    INSERT INTO poll_receipts (poll_id, voter_id) VALUES (p_poll_id, auth.uid());
  EXCEPTION WHEN unique_violation THEN
    RAISE EXCEPTION 'you have already voted in this election';
  END;

  INSERT INTO election_counts (poll_id, choice, votes) VALUES (p_poll_id, p_choice, 1)
  ON CONFLICT (poll_id, choice) DO UPDATE SET votes = election_counts.votes + 1;
END;
$$;

-- -----------------------------------------------------------------------------
-- An election's terms are fixed once it exists. Without this an admin could
-- move ends_at into the past, read the sealed results, and move it back; or
-- rename a candidate mid-vote. The close may only move later.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.guard_election_terms()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF OLD.type <> 'election' THEN RETURN NEW; END IF;
  IF NEW.type IS DISTINCT FROM OLD.type
     OR NEW.options IS DISTINCT FROM OLD.options
     OR NEW.seats IS DISTINCT FROM OLD.seats THEN
    RAISE EXCEPTION 'an election''s candidates and positions cannot change once created'
      USING ERRCODE = '42501';
  END IF;
  IF NEW.ends_at < OLD.ends_at THEN
    RAISE EXCEPTION 'an election''s closing time can only be extended' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS polls_election_terms ON public.polls;
CREATE TRIGGER polls_election_terms
  BEFORE UPDATE ON public.polls
  FOR EACH ROW EXECUTE FUNCTION public.guard_election_terms();

REVOKE EXECUTE ON FUNCTION public.guard_election_terms() FROM PUBLIC, anon, authenticated;

-- -----------------------------------------------------------------------------
-- election_results: sealed until the close. Ranks use rank(), so equal votes
-- share a rank and a tie on a seat boundary is visible to the caller.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.election_results(p_poll_id uuid)
RETURNS TABLE (choice text, votes integer, place integer, turnout integer, electorate integer)
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'sign in to see results' USING ERRCODE = '42501'; END IF;
  IF NOT EXISTS (SELECT 1 FROM polls p WHERE p.id = p_poll_id AND p.type = 'election' AND now() >= p.ends_at) THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT c.choice, c.votes,
         (rank() OVER (ORDER BY c.votes DESC))::int,
         (SELECT count(*)::int FROM poll_receipts r WHERE r.poll_id = p_poll_id),
         (SELECT count(*)::int FROM poll_electorate e WHERE e.poll_id = p_poll_id)
  FROM election_counts c
  WHERE c.poll_id = p_poll_id
  ORDER BY c.votes DESC, c.choice;
END;
$$;

REVOKE EXECUTE ON FUNCTION
  public.create_election(text, text, text[], text[], timestamptz, uuid[]),
  public.cast_ballot(uuid, text),
  public.election_results(uuid)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION
  public.create_election(text, text, text[], text[], timestamptz, uuid[]),
  public.cast_ballot(uuid, text),
  public.election_results(uuid)
  TO authenticated;
