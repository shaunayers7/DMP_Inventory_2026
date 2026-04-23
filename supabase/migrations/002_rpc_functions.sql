-- ============================================================
-- DMP Inventory 2026 — Roll Number Sequence RPC
-- Run after 001_initial_schema.sql
-- ============================================================

-- Atomic increment function for roll number sequences
-- Returns the new sequence value
create or replace function increment_roll_sequence(p_type text)
returns integer
language plpgsql
as $$
declare
  v_next integer;
begin
  insert into roll_number_sequences (type, last_sequence)
  values (p_type, 1)
  on conflict (type) do update
    set last_sequence = roll_number_sequences.last_sequence + 1
  returning last_sequence into v_next;

  return v_next;
end;
$$;
