-- Encontros de 2027: primeira quarta-feira de cada mes.
-- Idempotente: pode rodar mais de uma vez sem duplicar.
INSERT INTO meetings (meeting_date) VALUES
  ('2027-01-06'),
  ('2027-02-03'),
  ('2027-03-03'),
  ('2027-04-07'),
  ('2027-05-05'),
  ('2027-06-02'),
  ('2027-07-07'),
  ('2027-08-04'),
  ('2027-09-01'),
  ('2027-10-06'),
  ('2027-11-03'),
  ('2027-12-01')
ON CONFLICT (meeting_date) DO NOTHING;
