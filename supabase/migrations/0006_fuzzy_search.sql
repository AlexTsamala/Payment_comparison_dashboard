-- ================================================
-- Fuzzy company suggestions for manual assignment (bonus).
-- Uses pg_trgm to rank companies by name similarity to a query string
-- (e.g. an unmatched transaction's sender_name).
-- ================================================

CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS idx_companies_name_trgm
  ON companies USING gin (name gin_trgm_ops);

DROP FUNCTION IF EXISTS suggest_companies(text, integer);

CREATE OR REPLACE FUNCTION suggest_companies(p_query text, p_limit integer DEFAULT 5)
RETURNS TABLE (id uuid, name text, tax_id text, similarity real)
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
  SELECT c.id, c.name, c.tax_id, similarity(c.name, p_query) AS similarity
  FROM companies c
  WHERE p_query IS NOT NULL
    AND length(trim(p_query)) > 0
    AND similarity(c.name, p_query) > 0.1
  ORDER BY similarity(c.name, p_query) DESC, c.name
  LIMIT greatest(coalesce(p_limit, 5), 1);
$$;

GRANT EXECUTE ON FUNCTION suggest_companies(text, integer) TO authenticated;
