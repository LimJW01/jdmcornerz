-- Sample (made-up) data so the site has something to show.
-- Run this once, after the migration. Running it twice would create duplicates.

insert into public.workshops (name, area, state, brands, specialties, rating, review_count, verified, description) values
  ('Rotary Garage KL',    'Cheras',      'Kuala Lumpur', '{Mazda}',                         '{"Rotary rebuild","Tuning"}',          4.8, 126, true,  '13B / 20B rebuild specialist. 15 years on FD3S and FC3S.'),
  ('Turbo Works Subang',  'Subang Jaya', 'Selangor',     '{Toyota,Nissan}',                 '{"Turbo & tuning","Engine swap"}',     4.6, 88,  true,  '2JZ, RB26 and SR20 builds. Dyno on site.'),
  ('Old School Honda JB', 'Johor Bahru', 'Johor',        '{Honda}',                         '{"VTEC / B-series",Gearbox}',          4.5, 54,  true,  'EK9, DC2 and S2000 care. Rare Honda parts sourcing.'),
  ('Wire & ECU Penang',   'Bayan Lepas', 'Penang',       '{Nissan,Subaru,Mitsubishi}',      '{"ECU / wiring","Turbo & tuning"}',    4.7, 71,  false, 'Standalone ECU installs and old wiring harness repair.'),
  ('Classic AE86 Ipoh',   'Ipoh',        'Perak',        '{Toyota}',                        '{Restoration,Suspension}',             4.4, 32,  false, 'Hachiroku restorations, rust repair and bodywork.'),
  ('Gearbox Lab Klang',   'Klang',       'Selangor',     '{Nissan,Mazda,Toyota}',           '{Gearbox,"Clutch & LSD"}',             4.9, 143, true,  'Manual gearbox rebuilds: R154, Getrag, Mazda 5-speed.');

insert into public.part_listings (title, chassis, brand, engine, grade, state, price, includes) values
  ('FD3S RX-7 Half-Cut (Front)', 'FD3S',  'Mazda',      '13B-REW', 'Auction grade 4',   'Selangor',     18500, 'Engine, ECU, wiring, turbos, gearbox'),
  ('JZA80 Supra Half-Cut',       'JZA80', 'Toyota',     '2JZ-GTE', 'Auction grade 4.5', 'Johor',        24000, 'Engine, ECU, twin turbo, 6-speed'),
  ('S15 Silvia Half-Cut',        'S15',   'Nissan',     'SR20DET', 'Auction grade 4',   'Penang',        9800, 'Engine, ECU, gearbox, harness'),
  ('EK9 Civic Type R Half-Cut',  'EK9',   'Honda',      'B16B',    'Auction grade 3.5', 'Kuala Lumpur',  7200, 'Engine, ECU, gearbox, LSD'),
  ('EVO 6 Half-Cut',             'CP9A',  'Mitsubishi', '4G63',    'Auction grade 4',   'Selangor',     11500, 'Engine, ECU, turbo, transfer case'),
  ('FC3S RX-7 Half-Cut',         'FC3S',  'Mazda',      '13B-T',   'Auction grade 3',   'Perak',         5600, 'Engine, gearbox, front suspension');
