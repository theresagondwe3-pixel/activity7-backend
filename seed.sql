INSERT INTO records (title, category, description, status)
SELECT * FROM (VALUES
  ('Broken classroom light', 'Electrical', 'The light in Room B12 does not switch on.', 'Pending'),
  ('Leaking tap in hostel', 'Plumbing', 'The tap in Block C bathroom drips all night.', 'In progress'),
  ('Cracked lecture desk', 'Furniture', 'A desk in Lecture Hall 2 has a broken leg.', 'Pending'),
  ('Flickering corridor lamp', 'Electrical', 'The lamp outside the library flickers and buzzes.', 'Completed'),
  ('Blocked toilet drain', 'Plumbing', 'Water drains slowly in the ground floor toilets.', 'In progress'),
  ('Wobbly lab stool', 'Furniture', 'Three stools in the computer lab are unstable.', 'Pending'),
  ('Dead socket in office', 'Electrical', 'The wall socket in the admin office has no power.', 'Completed'),
  ('Broken window latch', 'Furniture', 'The window latch in Room A4 will not close.', 'Pending')
) AS v(title, category, description, status)
WHERE NOT EXISTS (SELECT 1 FROM records);
