-- =============================================================================
-- Apnea Total as an instructor agency. Built 2026-12-04.
--
-- The instructor join form and the admin "Add instructor" form now offer
-- Apnea Total alongside Molchanovs, AIDA, SSI and PADI. instructor_applications
-- checks the agency against a fixed list (0005), so widen it, or an Apnea
-- Total applicant's submission is rejected. `instructors.agency` has no check.
--
-- Idempotent: safe to run again.
-- =============================================================================

BEGIN;

ALTER TABLE public.instructor_applications
  DROP CONSTRAINT IF EXISTS instructor_applications_agency_check;

ALTER TABLE public.instructor_applications
  ADD CONSTRAINT instructor_applications_agency_check
  CHECK (agency IN ('Molchanovs', 'AIDA', 'SSI', 'PADI', 'Apnea Total'));

COMMIT;
