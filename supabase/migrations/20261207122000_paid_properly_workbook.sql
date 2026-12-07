-- The Paid Properly Workbook (21 pages, fillable) — the course's download.
-- Upload the PDF first: Supabase → Storage → product-files → folder paid-properly/
-- → file name "The-Paid-Properly-Workbook.pdf". Buyers then get a 24-hour signed link
-- from their dashboard (products.functions.ts reads download_path).
update public.products
  set download_path = 'paid-properly/The-Paid-Properly-Workbook.pdf'
  where slug = 'paid-properly';
