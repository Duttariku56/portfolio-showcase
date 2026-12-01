-- Replace placeholder achievements with IDF course certificates.
DELETE FROM public.achievements;

INSERT INTO public.achievements (title, subtitle, description, year, tag, display_order)
VALUES
  (
    'AI for Designers',
    'Interaction Design Foundation (IxDF)',
    'Course certificate in AI-powered design workflows and human-centered AI applications.',
    2024,
    'Certificate',
    1
  ),
  (
    'Accessibility: How to Design for All',
    'Interaction Design Foundation (IxDF)',
    'Course certificate in inclusive design practices and accessible product experiences.',
    2024,
    'Certificate',
    2
  ),
  (
    'UX Management: Strategy and Tactics',
    'Interaction Design Foundation (IxDF)',
    'Course certificate in UX leadership, strategy, and cross-functional product delivery.',
    2024,
    'Certificate',
    3
  ),
  (
    'Visual Design: The Ultimate Guide',
    'Interaction Design Foundation (IxDF)',
    'Completed with distinction - Top 10% in class. August 2024.',
    2024,
    'Certificate',
    4
  ),
  (
    'Mobile UI Design',
    'Interaction Design Foundation (IxDF)',
    'Course certificate in mobile interface patterns and responsive product design. August 2024.',
    2024,
    'Certificate',
    5
  );
