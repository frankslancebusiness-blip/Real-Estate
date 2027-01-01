-- Safe additive migration for Patta and Government/Layout Approval document attachments.

ALTER TABLE IF EXISTS public.land_submissions
  ADD COLUMN IF NOT EXISTS patta_document jsonb,
  ADD COLUMN IF NOT EXISTS approval_document jsonb;
