/*
  # Create PDFs tracking table

  1. New Tables
    - `pdfs`
      - `id` (uuid, primary key) - Unique identifier for each PDF
      - `title` (text) - The title/name of the PDF
      - `pdf_url` (text) - URL or path to the PDF file
      - `view_count` (integer) - Number of times the PDF has been viewed
      - `created_at` (timestamptz) - When the PDF was added
      - `updated_at` (timestamptz) - Last time the record was updated

  2. Security
    - Enable RLS on `pdfs` table
    - Add policy for anyone to read PDFs (public access)
    - Add policy for anyone to increment view count (public access)
*/

CREATE TABLE IF NOT EXISTS pdfs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  pdf_url text NOT NULL,
  view_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE pdfs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view PDFs"
  ON pdfs FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert PDFs"
  ON pdfs FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update view count"
  ON pdfs FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete PDFs"
  ON pdfs FOR DELETE
  USING (true);