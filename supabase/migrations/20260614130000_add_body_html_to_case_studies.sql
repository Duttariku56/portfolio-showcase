-- Lets a case study's body be a single hand-authored HTML file instead of
-- being assembled from the block editor, for pixel-accurate layouts (e.g.
-- exported straight from Figma) that the block editor can't reproduce.
-- When set, this replaces the block-editor content entirely on the public
-- page; content_sections stays untouched for case studies that don't use it.
ALTER TABLE public.case_studies
  ADD COLUMN IF NOT EXISTS body_html text;
