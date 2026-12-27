-- Demo data: made-up samples for every feature, so each page has something to try out.
--
-- How to use: sign up on the site first, then run this whole file once in the Supabase SQL Editor.
-- Everything below is created as the FIRST account on the site (normally yours), so you can try
-- every button on it: your bookings, reviews, garage, car and part listings, and meets.
-- To take it all away again, run demo_data_remove.sql.
--
-- Phone numbers are made up (+60 12-000 0000 style), so the WhatsApp and call buttons lead nowhere.

begin;

-- Act as the first account, so "auth.uid()" (who is logged in) works the same as on the site.
select set_config(
  'request.jwt.claims',
  json_build_object('sub', id, 'role', 'authenticated')::text,
  true
)
from auth.users
order by created_at
limit 1;


-- ---------- Workshops: more regions and brands ----------
insert into public.workshops (name, area, state, brands, specialties, rating, review_count, verified, description) values
  ('Borneo Drift Garage',      'Kota Kinabalu', 'Sabah',    '{Nissan,Toyota}',           '{Suspension,"Turbo & tuning"}',     4.6, 22, true,  'Drift setups for S-chassis and JZX. Alignment and coilover tuning in-house.'),
  ('Kuching Euro & JDM Works', 'Kuching',       'Sarawak',  '{BMW,Honda,Toyota}',        '{"Engine swap",Diagnostics}',       4.3, 15, false, 'Japanese and German cars under one roof. K-series and B58 swaps.'),
  ('Coastline Motorsport',     'Kuantan',       'Pahang',   '{Subaru,Mitsubishi}',       '{"Turbo & tuning","AWD & gearbox"}', 4.7, 39, true,  'EJ20 and 4G63 specialists. Transfer case and diff rebuilds.'),
  ('Melaka Proton Tuners',     'Ayer Keroh',    'Melaka',   '{Proton,Perodua,Mitsubishi}', '{"Engine swap","ECU / wiring"}',  4.2, 18, false, 'Satria Neo, Putra and Wira 4G93T builds. Local favourites done properly.');


-- ---------- Workshop reviews (each review needs a finished booking first) ----------
create temporary table review_samples (
  workshop text, customer_name text, car_name text, problem text, days_ago int, rating int, comment text
) on commit drop;

insert into review_samples values
  ('Rotary Garage KL',   'Jason Lim',     'Mazda RX-7 FD3S',       'Low compression on rotor 2, rebuild quote please.', 40, 5, 'Rebuilt my 13B-REW properly, explained every step and showed me the old seals. Pricey but worth it.'),
  ('Rotary Garage KL',   'Ahmad Faiz',    'Mazda RX-8',            'Hard start when hot.',                              25, 4, 'Fixed the hot-start issue in two days. Waiting area is small but the work is solid.'),
  ('Turbo Works Subang', 'Daniel Tan',    'Toyota Supra JZA80',    'Single turbo conversion and tune.',                 60, 5, 'Made 520whp on their dyno, smooth and reliable. Clear quote, no surprises.'),
  ('Turbo Works Subang', 'Nurul Huda',    'Nissan Silvia S15',     'Boost leak and idle hunting.',                      18, 4, 'Found two split hoses and a bad BOV. Car feels new again.'),
  ('Gearbox Lab Klang',  'Kumar Rajan',   'Nissan Skyline R33',    'Grinding in 3rd gear.',                             33, 5, 'Rebuilt my RB25 gearbox with new synchros. Shifts like butter now.'),
  ('Old School Honda JB','Wei Jie',       'Honda Civic EK9',       'VTEC not engaging.',                                12, 3, 'Fixed in the end, but took a week longer than promised.');

with finished as (
  insert into public.bookings (workshop_id, customer_name, contact_phone, car_name, problem, preferred_date, preferred_time, status)
  select w.id, s.customer_name, '+60 12-000 0000', s.car_name, s.problem, current_date - s.days_ago, time '09:00', 'completed'
  from review_samples s
  join public.workshops w on w.name = s.workshop
  returning id, problem
)
-- each review is dated the day after its visit
insert into public.reviews (booking_id, rating, comment, created_at)
select f.id, s.rating, s.comment, current_date - s.days_ago + 1
from finished f
join review_samples s on s.problem = f.problem;


-- ---------- Your bookings, one in each state you can act on ----------
insert into public.bookings (workshop_id, customer_name, contact_phone, car_name, problem, preferred_date, preferred_time, status, proposed_date, proposed_time, workshop_note)
select w.id, coalesce(nullif(p.display_name, ''), 'JDM Cornerz'), '+60 12-000 0000', b.car_name, b.problem, current_date + b.in_days, b.slot::time, b.status, b.proposed_date, b.proposed_slot::time, b.note
from (values
  ('Gearbox Lab Klang',   'Honda Integra DC2', 'Clutch slipping above 6,000 rpm.',            5,  '10:00',     'pending',     null::date,        null,        null),
  ('Wire & ECU Penang',   'Nissan Silvia S15', 'Install a standalone ECU and base map.',      8,  '15:00',     'rescheduled', current_date + 12, '11:00',   'Our dyno is booked that day. Can you come on this date instead?'),
  ('Coastline Motorsport','Subaru WRX STI',    'Full service and check the transfer case.',   3,  '09:00',     'confirmed',   null,              null,        'See you then. Please bring the car before 10am.')
) as b(workshop, car_name, problem, in_days, slot, status, proposed_date, proposed_slot, note)
join public.workshops w on w.name = b.workshop
left join public.profiles p on p.id = auth.uid();


-- ---------- Cars for sale ----------
insert into public.car_listings (seller_name, contact_phone, title, brand, model, chassis, year, mileage_km, price, transmission, state, description) values
  ('Legend Imports KL',  '+60 3-0000 0001',  '1999 Nissan Skyline GT-R V-Spec, Bayside Blue', 'Nissan',     'Skyline GT-R',      'BNR34', 1999,  82000, 1280000, 'manual',    'Kuala Lumpur', 'Original paint, matching numbers RB26DETT. Full import papers and auction sheet grade 4.5.'),
  ('Legend Imports KL',  '+60 3-0000 0001',  '1997 Toyota Supra RZ 6-speed',                  'Toyota',     'Supra RZ',          'JZA80', 1997, 118000,  668000, 'manual',    'Selangor',     '2JZ-GTE with Getrag V160. Mild mods: exhaust, intake, boost controller. Receipts available.'),
  ('Haziq Rahman',       '+60 12-000 0002', '1996 Honda Integra Type R DC2',                 'Honda',      'Integra Type R',    'DC2',   1996, 154000,  138000, 'manual',    'Johor',        'Championship White. B18C rebuilt at 140k km. Spoon seats, Mugen exhaust. Owner for 8 years.'),
  ('Aaron Chong',        '+60 12-000 0003', '1987 Toyota Sprinter Trueno AE86 GT-Apex',       'Toyota',     'Sprinter Trueno',   'AE86',  1987, 212000,   98000, 'manual',    'Perak',        'Panda colour, 4A-GE 16V. Some rust on the rear arches, everything else solid. Touge-ready.'),
  ('Legend Imports KL',  '+60 3-0000 0001',  '2004 Mitsubishi Lancer Evolution VIII',         'Mitsubishi', 'Lancer Evolution',  'CT9A',  2004,  96000,  145000, 'manual',    'Kuala Lumpur', '4G63 with AYC. Stock and clean, never tracked. Comes with spare set of wheels.'),
  ('Siti Aisyah',        '+60 12-000 0004', '2009 Proton Satria Neo CPS R3 Lite',            'Proton',     'Satria Neo',        'CPS',   2009, 131000,   32000, 'manual',    'Penang',       'R3 suspension and exhaust. Great first project car, cheap to run and parts are everywhere.'),
  ('Marcus Wong',        '+60 12-000 0005', '2016 Subaru WRX STI',                           'Subaru',     'WRX STI',           'VAB',   2016,  74000,  168000, 'manual',    'Selangor',     'EJ257, full Subaru service history. Cobb Accessport, otherwise stock.'),
  ('Euro Prestige Cars', '+60 3-0000 0006',  '2011 BMW M3 Coupe E92',                         'BMW',        'M3',                'E92',   2011,  88000,  239000, 'automatic', 'Kuala Lumpur', 'S65 V8 with DCT. Rod bearings done at 80k km. Not JDM, but a legend anyway.');

-- The dealer listings (a seller's account type normally decides this).
update public.car_listings
set seller_type = 'dealer'
where seller_name in ('Legend Imports KL', 'Euro Prestige Cars');

-- One reported listing, so the admin page has something to handle.
insert into public.listing_reports (car_listing_id, reason, details)
select id, 'wrong_information', 'The photos look like a different car, and the mileage seems too low.'
from public.car_listings
where title = '2004 Mitsubishi Lancer Evolution VIII';


-- ---------- Parts you are selling (one of them already sold) ----------
insert into public.part_listings (seller_name, contact_phone, title, category, brand, chassis, engine, grade, state, price, includes, description, status) values
  ('JDM Cornerz', '+60 12-000 0000', 'RB26DETT Complete Engine',          'engine',     'Nissan',  'BNR32', 'RB26DETT', 'Used, 98,000 km',  'Selangor',     32000, 'Engine, twin turbos, ECU, harness', 'Compression tested: 150 psi on all six. Pulled from a running car.', 'active'),
  ('JDM Cornerz', '+60 12-000 0000', 'Volk TE37 18x9.5 +22 (set of 4)',   'wheels',     'Nissan',  'S15',   '',         'Genuine, 8/10',    'Kuala Lumpur',  9800, '4 wheels, centre caps',              'Genuine Rays, no cracks or bends. Light kerb rash on one.',        'active'),
  ('JDM Cornerz', '+60 12-000 0000', 'Tein Flex Z Coilovers EK9 / DC2',   'suspension', 'Honda',   'EK9',   '',         'Used, 1 year',     'Johor',         2400, 'Front and rear, top mounts',         'Height and damping adjustable. Removed for a full rebuild.',      'active'),
  ('JDM Cornerz', '+60 12-000 0000', 'Apexi Power FC for FD3S',           'electrical', 'Mazda',   'FD3S',  '13B-REW',  'Used, with commander', 'Penang',    3500, 'ECU, hand controller',               'Base map for single turbo. Works perfectly.',                     'sold');


-- ---------- Car meets & events ----------
insert into public.car_meets (organiser_name, meet_type, title, starts_at, venue, area, state, description) values
  ('KL JDM Club',        'car_meet',  'Friday Night JDM Meet',              (current_date + 6  + time '21:30') at time zone 'Asia/Kuala_Lumpur', 'Petronas Bukit Jalil',      'Bukit Jalil',   'Kuala Lumpur', 'Weekly hangout. All JDM welcome, stock or modified. No revving or burnouts please.'),
  ('Genting Touge Crew', 'touge_run', 'Sunrise Touge Run to Genting',        (current_date + 9  + time '05:30') at time zone 'Asia/Kuala_Lumpur', 'Petronas Genting Sempah',   'Genting',       'Pahang',       'Convoy up at a safe pace, breakfast at the top. Follow traffic laws, no racing.'),
  ('Sepang Track Days',  'track_day', 'Open Track Day: Sepang North Track',  (current_date + 16 + time '08:00') at time zone 'Asia/Kuala_Lumpur', 'Sepang International Circuit', 'Sepang',     'Selangor',     'Helmet required. Tech inspection at 7am. Beginners group with an instructor.'),
  ('JB Car Culture',     'car_show',  'JB Retro JDM Show',                    (current_date + 23 + time '10:00') at time zone 'Asia/Kuala_Lumpur', 'Mid Valley Southkey car park', 'Johor Bahru', 'Johor',        'Show-and-shine for cars from the 80s and 90s. Prizes for best restoration.'),
  ('Penang Rotary Club', 'car_meet',  'Rotary Sunday Breakfast',             (current_date + 30 + time '08:30') at time zone 'Asia/Kuala_Lumpur', 'Gurney Drive',              'George Town',   'Penang',       'RX-7, RX-8 and anything with a rotor. Breakfast and a short cruise after.');

-- You are going to two of them.
insert into public.car_meet_attendees (car_meet_id)
select id from public.car_meets
where title in ('Friday Night JDM Meet', 'JB Retro JDM Show');


-- ---------- Your garage: two cars with reminders and service logs ----------
with car as (
  insert into public.garage_cars (name, note, road_tax_expiry, insurance_expiry, next_service_date)
  values ('Honda Integra Type R DC2', 'B18C, Championship White', current_date + 12, current_date + 140, current_date - 3)
  returning id
)
insert into public.garage_service_records (garage_car_id, service_date, description, mileage_km, cost, workshop_name)
select car.id, current_date - s.days_ago, s.description, s.mileage_km, s.cost, s.workshop_name
from car, (values
  (210, 'Timing belt, water pump and tensioner',  148000, 1450, 'Old School Honda JB'),
  (120, 'Oil change and new spark plugs',          151500,  320, 'Old School Honda JB'),
  (45,  'Spoon bucket seats fitted',               153200, 4800, ''),
  (10,  'New tyres: Yokohama AD08R 205/50R15',      154000, 1680, 'Tyre shop, Skudai')
) as s(days_ago, description, mileage_km, cost, workshop_name);

-- two of its jobs confirmed by a workshop, for its Car Passport
insert into public.passport_entries (user_id, garage_car_id, workshop_id, workshop_name, car_name, service_date, work_done, mileage_km)
select c.user_id, c.id, w.id, w.name, c.name, current_date - s.days_ago, s.work_done, s.mileage_km
from (values
  (160, 'Gearbox oil and clutch fluid changed. Clutch at about 60%.',      150200),
  (30,  'Valve clearance adjusted and VTEC solenoid gasket replaced.',     153600)
) as s(days_ago, work_done, mileage_km)
join public.garage_cars c on c.user_id = auth.uid() and c.name = 'Honda Integra Type R DC2'
join public.workshops w on w.name = 'Old School Honda JB';

with car as (
  insert into public.garage_cars (name, note, road_tax_expiry, insurance_expiry, next_service_date)
  values ('Nissan Silvia S15 Spec-R', 'SR20DET, daily and weekend touge', current_date + 200, current_date + 25, current_date + 60)
  returning id
)
insert into public.garage_service_records (garage_car_id, service_date, description, mileage_km, cost, workshop_name)
select car.id, current_date - s.days_ago, s.description, s.mileage_km, s.cost, s.workshop_name
from car, (values
  (90, 'Boost leak fixed, new BOV',        121000,  850, 'Turbo Works Subang'),
  (30, 'Coilovers and wheel alignment',    122400, 3900, 'Borneo Drift Garage')
) as s(days_ago, description, mileage_km, cost, workshop_name);


-- ---------- Partner links (made-up companies; example.com leads nowhere) ----------
insert into public.partners (kind, name, website, areas, description, licence_number, price_from) values
  ('rentals', 'Klang Valley Sports Rentals', 'https://example.com/klang-valley-sports', 'Kuala Lumpur, Selangor', 'GR86, Civic Type R and Swift Sport by the day, with insurance included.', 'SAMPLE-001', 280),
  ('rentals', 'Island Car Hire Penang',      'https://example.com/island-car-hire',     'Penang, Kedah',          'Everyday cars and MPVs, with airport pick-up.',                          'SAMPLE-002', 95),
  ('cars',    'Sample Car Marketplace',      'https://example.com/car-marketplace?q={car}', 'All of Malaysia',        'Thousands of used cars from dealers around the country.',                '',           null);


-- ---------- A car you want to buy (the sample cars are your own, so they do not show as matches) ----------
insert into public.wanted_cars (brand, model, max_price) values ('Honda', 'Integra DC2', 150000);


-- ---------- Car service vendors (made-up businesses; real companies are only linked, never listed) ----------
insert into public.service_vendors (category, name, area, state, description, contact_phone, price_from, price_unit, turnaround, comes_to_you, verified) values
  ('towing',     'Rescue 24 Towing Klang Valley', 'Shah Alam',      'Selangor',     'Flatbed and wheel-lift trucks around the Klang Valley, day and night. Gentle loading for lowered cars.', '+60 12-000 0101', 150, 'first 10 km', '24 hours', true,  true),
  ('towing',     'Southern Flatbed Recovery',     'Johor Bahru',    'Johor',        'Flatbed only, so low bodykits and diffusers are safe. Works with most insurers'' roadside panels.',         '+60 12-000 0102', 200, 'first 10 km', '24 hours', true,  true),
  ('towing',     'Penang Highway Tow & Recovery', 'Butterworth',    'Penang',       'Covers the North-South Expressway from Juru to Gurun, plus the island.',                                   '+60 12-000 0103', 180, 'first 15 km', '24 hours', true,  false),
  ('road_tax',   'Road Tax Express Runner',       'Cheras',         'Kuala Lumpur', 'We renew your road tax and deliver the printout to your door. Insurance must be valid first.',            '+60 12-000 0104',  15, 'service fee', 'Same day', true,  true),
  ('insurance',  'Modified Car Insurance Desk',   'Petaling Jaya',  'Selangor',     'Quotes from several insurers for modified and imported cars, with the mods properly declared.',           '+60 12-000 0105',   0, 'free quote',  '1 working day', false, true),
  ('inspection', 'Pre-Purchase Inspection Pro',   'Subang Jaya',    'Selangor',     'A 150-point check before you buy: engine, gearbox, chassis rust, accident repairs and a road test.',     '+60 12-000 0106', 250, 'per car',     '2 hours',  true,  true),
  ('inspection', 'Inspection Runner KL',          'Kepong',         'Kuala Lumpur', 'We take your car for its ownership-transfer inspection and bring it back. Inspection fee charged at cost.', '+60 12-000 0107',  80, 'service fee', 'Same day', true,  false),
  ('jpj_runner', 'Ipoh JPJ Runner Services',      'Ipoh',           'Perak',        'Ownership transfers, number plate changes and licence renewals. We queue so you do not have to.',         '+60 12-000 0108',  60, 'per job',     '1-2 days', true,  false),
  ('jpj_runner', 'Kuching Document Runner',       'Kuching',        'Sarawak',      'JPJ paperwork for East Malaysia, including transfers between states.',                                     '+60 12-000 0109',  70, 'per job',     '2 days',   true,  false);

-- ---------- A job you asked quotes for, with two prices to choose from ----------
insert into public.quote_requests (car_name, brand, state, problem)
values ('Honda Integra DC2', 'Honda', 'Selangor', 'Timing belt and water pump are due at 148,000 km. Please quote for parts and labour.');

-- Nobody can quote for their own request, so stop acting as the first account for this last part.
select set_config('request.jwt.claims', '', true);

insert into public.workshop_quotes (quote_request_id, workshop_id, price, message)
select r.id, w.id, q.price, q.message
from (values
  ('Turbo Works Subang', 980,  'Gates belt kit, water pump, coolant and labour. Ready the same day.'),
  ('Gearbox Lab Klang',  1150, 'Genuine Honda parts and labour, with a 6-month warranty on the work.')
) as q(workshop, price, message)
join public.workshops w on w.name = q.workshop
join public.quote_requests r
  on r.problem = 'Timing belt and water pump are due at 148,000 km. Please quote for parts and labour.';


commit;
