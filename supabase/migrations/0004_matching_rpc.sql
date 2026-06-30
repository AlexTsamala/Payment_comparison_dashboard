-- ================================================
-- Auto-matching RPC: match unmatched transactions to companies by exact INN.
-- Single set-based UPDATE (efficient, idempotent, only touches 'unmatched').
-- ================================================

DROP FUNCTION IF EXISTS match_transactions_by_inn();

CREATE OR REPLACE FUNCTION match_transactions_by_inn()
RETURNS integer
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
DECLARE
  affected integer;
BEGIN
  UPDATE bank_transactions t
  SET matched_company_id = c.id,
      match_method = 'inn_exact',
      match_confidence = 1.00,
      status = 'matched',
      updated_at = now()
  FROM companies c
  WHERE t.sender_inn = c.tax_id
    AND t.status = 'unmatched';

  GET DIAGNOSTICS affected = ROW_COUNT;
  RETURN affected;
END;
$$;

GRANT EXECUTE ON FUNCTION match_transactions_by_inn() TO authenticated;
