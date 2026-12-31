-- Add nullable kategori column to public.spb for MEP procurement classification
-- Allowed values: 'Instalasi', 'Armatur', 'Equipment', 'Alat Bantu' (NULL = pending owner confirmation)
ALTER TABLE public.spb
  ADD COLUMN IF NOT EXISTS kategori text;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'spb_kategori_check'
      AND conrelid = 'public.spb'::regclass
  ) THEN
    ALTER TABLE public.spb
      ADD CONSTRAINT spb_kategori_check
      CHECK (kategori IS NULL OR kategori IN ('Instalasi', 'Armatur', 'Equipment', 'Alat Bantu'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_spb_kategori ON public.spb (kategori);

COMMENT ON COLUMN public.spb.kategori IS
  'Klasifikasi item SPB: Instalasi, Armatur, Equipment, Alat Bantu; NULL jika masih ambigu/perlu sumber pemilik proyek.';
