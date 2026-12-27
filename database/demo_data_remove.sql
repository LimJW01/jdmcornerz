-- Removes everything demo_data.sql added (run it in the Supabase SQL Editor).
-- Things you created yourself on the site are not touched.
-- Workshops that got demo reviews will show "no reviews" afterwards, because ratings are
-- calculated from real reviews.

begin;

-- Bookings (their reviews are removed with them)
delete from public.bookings
where problem in (
  'Low compression on rotor 2, rebuild quote please.',
  'Hard start when hot.',
  'Single turbo conversion and tune.',
  'Boost leak and idle hunting.',
  'Grinding in 3rd gear.',
  'VTEC not engaging.',
  'Clutch slipping above 6,000 rpm.',
  'Install a standalone ECU and base map.',
  'Full service and check the transfer case.'
);

-- Quote requests (their quotes, and bookings made from them, are removed with them)
delete from public.quote_requests
where problem = 'Timing belt and water pump are due at 148,000 km. Please quote for parts and labour.';

-- Cars for sale (their reports are removed with them)
delete from public.car_listings
where title in (
  '1999 Nissan Skyline GT-R V-Spec, Bayside Blue',
  '1997 Toyota Supra RZ 6-speed',
  '1996 Honda Integra Type R DC2',
  '1987 Toyota Sprinter Trueno AE86 GT-Apex',
  '2004 Mitsubishi Lancer Evolution VIII',
  '2009 Proton Satria Neo CPS R3 Lite',
  '2016 Subaru WRX STI',
  '2011 BMW M3 Coupe E92'
);

delete from public.part_listings
where title in (
  'RB26DETT Complete Engine',
  'Volk TE37 18x9.5 +22 (set of 4)',
  'Tein Flex Z Coilovers EK9 / DC2',
  'Apexi Power FC for FD3S'
);

-- Meets (who is going is removed with them)
delete from public.car_meets
where title in (
  'Friday Night JDM Meet',
  'Sunrise Touge Run to Genting',
  'Open Track Day: Sepang North Track',
  'JB Retro JDM Show',
  'Rotary Sunday Breakfast'
);

-- Partner links and wanted cars
delete from public.partners where website like 'https://example.com/%';
delete from public.wanted_cars where brand = 'Honda' and model = 'Integra DC2' and max_price = 150000;

-- Cars for rent, from an earlier version of the sample data (their rental requests are removed with them)
delete from public.rental_cars
where title in (
  'Honda Civic Type R FK8, the weekend toy',
  'Toyota GR86, sharp and road legal',
  'Toyota Alphard for weddings and family trips',
  'Perodua Myvi GT, cheap and cheerful daily'
);

-- Car service vendors (their appointments are removed with them)
delete from public.service_vendors
where name in (
  'Rescue 24 Towing Klang Valley',
  'Southern Flatbed Recovery',
  'Penang Highway Tow & Recovery',
  'Road Tax Express Runner',
  'Modified Car Insurance Desk',
  'Pre-Purchase Inspection Pro',
  'Inspection Runner KL',
  'Ipoh JPJ Runner Services',
  'Kuching Document Runner'
);

-- Garage cars (their service logs are removed with them)
delete from public.garage_cars
where name in ('Honda Integra Type R DC2', 'Nissan Silvia S15 Spec-R');

delete from public.workshops
where name in (
  'Borneo Drift Garage',
  'Kuching Euro & JDM Works',
  'Coastline Motorsport',
  'Melaka Proton Tuners'
);

commit;
