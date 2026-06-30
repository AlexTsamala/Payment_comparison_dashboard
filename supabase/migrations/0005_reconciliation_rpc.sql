-- ================================================
-- Reporting RPCs: monthly stats + expected-vs-actual reconciliation.
-- p_month is any date within the target month. Pass NULL to get_monthly_stats
-- for an all-time view. "Active in month" uses a date-overlap rule (not the
-- status enum) so a contract paused mid-month still counts for that month.
-- ================================================

-- ---- Monthly stats --------------------------------------------------------
DROP FUNCTION IF EXISTS get_monthly_stats(date);

CREATE OR REPLACE FUNCTION get_monthly_stats(p_month date)
RETURNS TABLE (
  total_count integer,
  total_amount numeric,
  matched_count integer,
  matched_amount numeric,
  unmatched_count integer,
  unmatched_amount numeric,
  ignored_count integer,
  ignored_amount numeric,
  match_rate numeric
)
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
  WITH m AS (
    SELECT *
    FROM bank_transactions
    WHERE p_month IS NULL
       OR date_trunc('month', entry_date) = date_trunc('month', p_month)
  )
  SELECT
    count(*)::int,
    coalesce(sum(amount), 0),
    count(*) FILTER (WHERE status = 'matched')::int,
    coalesce(sum(amount) FILTER (WHERE status = 'matched'), 0),
    count(*) FILTER (WHERE status = 'unmatched')::int,
    coalesce(sum(amount) FILTER (WHERE status = 'unmatched'), 0),
    count(*) FILTER (WHERE status = 'ignored')::int,
    coalesce(sum(amount) FILTER (WHERE status = 'ignored'), 0),
    CASE
      WHEN count(*) FILTER (WHERE status IN ('matched', 'unmatched')) > 0
      THEN round(
        count(*) FILTER (WHERE status = 'matched')::numeric
        / count(*) FILTER (WHERE status IN ('matched', 'unmatched')),
        4
      )
      ELSE 0
    END
  FROM m;
$$;

GRANT EXECUTE ON FUNCTION get_monthly_stats(date) TO authenticated;

-- ---- Expected vs actual per company ---------------------------------------
DROP FUNCTION IF EXISTS get_monthly_reconciliation(date);

CREATE OR REPLACE FUNCTION get_monthly_reconciliation(p_month date)
RETURNS TABLE (
  company_id uuid,
  company_name text,
  tax_id text,
  expected numeric,
  actual numeric,
  difference numeric,
  matched_tx_count integer,
  status text,
  has_paused_or_ended_this_month boolean
)
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
  WITH bounds AS (
    SELECT
      date_trunc('month', p_month)::date AS month_start,
      (date_trunc('month', p_month) + interval '1 month - 1 day')::date AS month_end
  ),
  expected AS (
    SELECT
      c.id AS company_id,
      c.name AS company_name,
      c.tax_id,
      coalesce(sum(k.monthly_amount), 0) AS expected,
      bool_or(
        k.end_date IS NOT NULL
        AND k.end_date >= (SELECT month_start FROM bounds)
        AND k.end_date <= (SELECT month_end FROM bounds)
      ) AS ended_this_month
    FROM companies c
    LEFT JOIN contracts k
      ON k.company_id = c.id
      AND k.start_date <= (SELECT month_end FROM bounds)
      AND (k.end_date IS NULL OR k.end_date >= (SELECT month_start FROM bounds))
    GROUP BY c.id, c.name, c.tax_id
  ),
  actual AS (
    SELECT
      matched_company_id AS company_id,
      coalesce(sum(amount), 0) AS actual,
      count(*)::int AS matched_tx_count
    FROM bank_transactions
    WHERE status = 'matched'
      AND matched_company_id IS NOT NULL
      AND date_trunc('month', entry_date) = date_trunc('month', p_month)
    GROUP BY matched_company_id
  )
  SELECT
    e.company_id,
    e.company_name,
    e.tax_id,
    e.expected,
    coalesce(a.actual, 0) AS actual,
    coalesce(a.actual, 0) - e.expected AS difference,
    coalesce(a.matched_tx_count, 0) AS matched_tx_count,
    CASE
      WHEN e.expected = 0 AND coalesce(a.actual, 0) > 0 THEN 'unexpected'
      WHEN e.expected > 0 AND coalesce(a.actual, 0) = 0 THEN 'missing'
      WHEN coalesce(a.actual, 0) > e.expected THEN 'overpaid'
      WHEN coalesce(a.actual, 0) < e.expected THEN 'underpaid'
      ELSE 'paid'
    END AS status,
    coalesce(e.ended_this_month, false) AS has_paused_or_ended_this_month
  FROM expected e
  LEFT JOIN actual a ON a.company_id = e.company_id
  WHERE e.expected > 0 OR coalesce(a.actual, 0) > 0
  ORDER BY e.company_name;
$$;

GRANT EXECUTE ON FUNCTION get_monthly_reconciliation(date) TO authenticated;
