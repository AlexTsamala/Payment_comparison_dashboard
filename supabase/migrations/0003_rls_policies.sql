ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE bank_transactions ENABLE ROW LEVEL SECURITY;

-- Read access ---------------------------------------------------------------
DROP POLICY IF EXISTS "authenticated_read_companies" ON companies;
CREATE POLICY "authenticated_read_companies"
  ON companies FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "authenticated_read_contracts" ON contracts;
CREATE POLICY "authenticated_read_contracts"
  ON contracts FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "authenticated_read_transactions" ON bank_transactions;
CREATE POLICY "authenticated_read_transactions"
  ON bank_transactions FOR SELECT TO authenticated USING (true);

-- Write access (matching + manual assignment) -------------------------------
DROP POLICY IF EXISTS "authenticated_update_transactions" ON bank_transactions;
CREATE POLICY "authenticated_update_transactions"
  ON bank_transactions FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
