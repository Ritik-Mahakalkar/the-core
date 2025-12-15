-- Add policy for rooms table to fix the RLS warning
-- Since rooms are typically public information, allow authenticated users to read them
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view rooms" ON public.rooms
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Only admins and managers can manage rooms" ON public.rooms
  FOR ALL TO authenticated USING (
    get_current_user_role() IN ('admin', 'manager')
  ) WITH CHECK (
    get_current_user_role() IN ('admin', 'manager')
  );