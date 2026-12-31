-- Update public.spb.kategori constraint & comment to match Monitoring Atiara taxonomy
-- Exact 6 values learned from Monitoring_SPB_Atiara_Ubud_Bali_Update_281226#PIVOT.xlsx
-- (Sheet: "Monitoring Atiara", Col F: "KATAGORI", rows 4-279)
ALTER TABLE public.spb DROP CONSTRAINT IF EXISTS spb_kategori_check;

UPDATE public.spb SET kategori = NULL;

ALTER TABLE public.spb ADD CONSTRAINT spb_kategori_check CHECK (
  kategori IS NULL OR kategori IN (
    'OFFICE', 'ALAT KERJA', 'MATERIAL BANTU', 'INSTALASI', 'ARMATURE', 'MATERIAL UTAMA'
  )
);

COMMENT ON COLUMN public.spb.kategori IS
  'Klasifikasi item SPB mengikuti tabel Monitoring Atiara: OFFICE, ALAT KERJA, MATERIAL BANTU, INSTALASI, ARMATURE, MATERIAL UTAMA; NULL untuk baris judul/kosong/ambigu.';
