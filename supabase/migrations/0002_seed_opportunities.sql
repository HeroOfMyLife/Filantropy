-- Filantropy — demo seed data (Lagos / Abuja / Ibadan / Enugu / Kaduna)
-- Run after 0001_init.sql. Safe to re-run: it wipes and re-inserts its own rows only.
-- Organizations here have no owner_id (null) since no real auth.users exist yet for them —
-- that's fine, owner_id is nullable and only matters for the org-side "post an opportunity" flow.

delete from applications where opportunity_id in (select id from opportunities);
delete from saved_opportunities where opportunity_id in (select id from opportunities);
delete from opportunities;
delete from organizations;

-- ─────────────────────────────────────────────────────────────────────────
-- organizations
-- ─────────────────────────────────────────────────────────────────────────
insert into organizations (id, name, description, logo_url, verified, city, address, lat, lng) values
  ('a1000000-0000-0000-0000-000000000001', 'Green Lagos Initiative', 'Community-led environmental cleanup and reforestation across Lagos.', null, true, 'Lagos', 'Landmark Beach, Victoria Island', 6.4281, 3.4219),
  ('a1000000-0000-0000-0000-000000000002', 'Bright Path Literacy', 'After-school reading and tutoring programs for children in underserved neighbourhoods.', null, true, 'Lagos', 'Makoko Waterfront', 6.4926, 3.3792),
  ('a1000000-0000-0000-0000-000000000003', 'Elderly Care Abuja', 'Meal delivery, companionship visits and errands for elderly residents.', null, true, 'Abuja', 'Wuse II', 9.0765, 7.4761),
  ('a1000000-0000-0000-0000-000000000004', 'Paws of Naija', 'Street animal rescue, vaccination drives and shelter support.', null, false, 'Lagos', 'Yaba', 6.5095, 3.3711),
  ('a1000000-0000-0000-0000-000000000005', 'Artisan Bridge Network', 'Digital skills training connecting local artisans and craftspeople to online customers.', null, true, 'Ibadan', 'Bodija Market', 7.4139, 3.9048),
  ('a1000000-0000-0000-0000-000000000006', 'Kaduna Health Outreach', 'Free community health screenings and first-aid training.', null, true, 'Kaduna', 'Sabon Gari', 10.5222, 7.4383),
  ('a1000000-0000-0000-0000-000000000007', 'Enugu Women''s Collective', 'Skills workshops and market-day support for women-led small businesses.', null, false, 'Enugu', 'Ogui Road', 6.4483, 7.5136);

-- ─────────────────────────────────────────────────────────────────────────
-- opportunities — 18 across 7 causes, all lat/lng within a few km of the org's city centre
-- so nearby_opportunities() returns sane distances for a demo search anchored on that city.
-- ─────────────────────────────────────────────────────────────────────────
insert into opportunities
  (org_id, cause_id, title, description, photo_url, address, lat, lng, starts_at, ends_at, schedule_label, spots_total, spots_remaining, requirements, status)
values
  -- Green Lagos Initiative — environment
  ('a1000000-0000-0000-0000-000000000001', (select id from causes where slug = 'environment'),
   'Bar Beach Cleanup', 'Join a coordinated shoreline cleanup along Bar Beach — bags, gloves and water provided.', '/img/hero-1-lagos-market.jpg', 'Bar Beach, Victoria Island, Lagos', 6.4224, 3.4159,
   '2026-08-22 08:00+01', '2026-08-22 11:00+01', 'Sat, Aug 22 · 8–11am', 30, 12, 'No experience needed', 'open'),
  ('a1000000-0000-0000-0000-000000000001', (select id from causes where slug = 'environment'),
   'Mangrove Replanting, Lekki', 'Help restore mangrove cover along the Lekki wetlands with the Green Lagos team.', '/img/hero-2-learning-outdoors.jpg', 'Lekki Conservation Centre, Lagos', 6.4432, 3.5510,
   '2026-08-23 07:30+01', '2026-08-23 10:30+01', 'Sun, Aug 23 · 7:30–10:30am', 20, 4, 'Wear closed shoes', 'open'),
  ('a1000000-0000-0000-0000-000000000001', (select id from causes where slug = 'environment'),
   'Neighbourhood Recycling Drive', 'Sort household recyclables and help residents set up drop-off points.', '/img/misc-1-danfo-bus.jpg', 'Surulere, Lagos', 6.4924, 3.3480,
   '2026-08-25 09:00+01', '2026-08-25 12:00+01', 'Tue, Aug 25 · 9am–12pm', 15, 15, 'None', 'open'),

  -- Bright Path Literacy — education
  ('a1000000-0000-0000-0000-000000000002', (select id from causes where slug = 'education'),
   'Reading Buddies, Makoko', 'Pair up with a child for weekly reading practice in the Makoko community library.', '/img/card-2-village-street-kids.jpg', 'Makoko Waterfront, Lagos', 6.4951, 3.3823,
   '2026-08-19 15:00+01', '2026-08-19 17:00+01', 'Weekly · Wed · 3–5pm', 12, 3, 'Basic literacy in English', 'open'),
  ('a1000000-0000-0000-0000-000000000002', (select id from causes where slug = 'education'),
   'Weekend Homework Club', 'Support primary school pupils with weekend homework and revision.', '/img/card-1-children-playing.jpg', 'Yaba, Lagos', 6.5158, 3.3696,
   '2026-08-24 10:00+01', '2026-08-24 13:00+01', 'Sat, Aug 24 · 10am–1pm', 18, 6, 'None', 'open'),
  ('a1000000-0000-0000-0000-000000000002', (select id from causes where slug = 'education'),
   'Basic Digital Literacy for Teens', 'Teach basic computer and internet skills to secondary school students.', '/img/hero-3-teaching-session.jpg', 'Ebute Metta, Lagos', 6.4890, 3.3822,
   '2026-08-27 14:00+01', '2026-08-27 16:00+01', 'Thu, Aug 27 · 2–4pm', 15, 15, 'Comfortable with a laptop', 'open'),

  -- Elderly Care Abuja — seniors
  ('a1000000-0000-0000-0000-000000000003', (select id from causes where slug = 'seniors'),
   'Meal Delivery Round, Wuse', 'Deliver hot meals and check in on elderly residents across Wuse II.', '/img/card-3-enugu-women.jpg', 'Wuse II, Abuja', 9.0724, 7.4818,
   '2026-08-20 11:00+01', '2026-08-20 14:00+01', 'Flexible · most weekdays · 11am–2pm', 10, 10, 'Valid driver''s licence preferred', 'open'),
  ('a1000000-0000-0000-0000-000000000003', (select id from causes where slug = 'seniors'),
   'Companionship Visits, Garki', 'Spend an afternoon visiting and chatting with residents at a Garki care home.', '/img/avatar-3-farmer.jpg', 'Garki, Abuja', 9.0333, 7.4833,
   '2026-08-21 13:00+01', '2026-08-21 15:00+01', 'Weekly · Fri · 1–3pm', 8, 2, 'Patience and a friendly ear', 'open'),

  -- Paws of Naija — animal welfare
  ('a1000000-0000-0000-0000-000000000004', (select id from causes where slug = 'animal-welfare'),
   'Street Dog Vaccination Drive', 'Assist a visiting vet team with a free vaccination clinic for street dogs.', '/img/misc-2-rickshaw.jpg', 'Yaba, Lagos', 6.5095, 3.3711,
   '2026-08-26 09:00+01', '2026-08-26 13:00+01', 'Wed, Aug 26 · 9am–1pm', 12, 5, 'No experience needed', 'open'),
  ('a1000000-0000-0000-0000-000000000004', (select id from causes where slug = 'animal-welfare'),
   'Shelter Cleaning & Feeding', 'Hands-on help cleaning kennels and feeding rescued animals at the shelter.', '/img/detail-hero-celebration.jpg', 'Ojota, Lagos', 6.5730, 3.3808,
   '2026-08-22 08:00+01', '2026-08-22 10:00+01', 'Sat, Aug 22 · 8–10am', 10, 0, 'None', 'full'),

  -- Artisan Bridge Network — skills training
  ('a1000000-0000-0000-0000-000000000005', (select id from causes where slug = 'skills-training'),
   'Teach Smartphone Basics to Artisans', 'Help local craftspeople get comfortable using a smartphone to reach customers online.', '/img/hero-4-kaduna-gathering.jpg', 'Bodija Market, Ibadan', 7.4139, 3.9048,
   '2026-08-23 10:00+01', '2026-08-23 13:00+01', 'Sun, Aug 23 · 10am–1pm', 16, 9, 'Patience teaching first-time smartphone users', 'open'),
  ('a1000000-0000-0000-0000-000000000005', (select id from causes where slug = 'skills-training'),
   'Photograph Artisans'' Work for Online Listings', 'Take simple product photos of artisans'' goods to help them sell online.', '/img/card-1-children-playing.jpg', 'Bodija Market, Ibadan', 7.4150, 3.9060,
   '2026-08-24 09:00+01', '2026-08-24 12:00+01', 'Sat, Aug 24 · 9am–12pm', 6, 1, 'Own smartphone with a decent camera', 'open'),
  ('a1000000-0000-0000-0000-000000000005', (select id from causes where slug = 'skills-training'),
   'Basic Bookkeeping Workshop', 'Run a simple session on tracking sales and expenses for small traders.', '/img/hero-3-teaching-session.jpg', 'Bodija Market, Ibadan', 7.4125, 3.9033,
   '2026-08-28 15:00+01', '2026-08-28 17:00+01', 'Fri, Aug 28 · 3–5pm', 10, 10, 'Comfortable with basic arithmetic', 'open'),

  -- Kaduna Health Outreach — health
  ('a1000000-0000-0000-0000-000000000006', (select id from causes where slug = 'health'),
   'Free Blood Pressure Screening', 'Support a community health screening day — registration, guidance, translation.', '/img/hero-4-kaduna-gathering.jpg', 'Sabon Gari, Kaduna', 10.5222, 7.4383,
   '2026-08-21 09:00+01', '2026-08-21 13:00+01', 'Fri, Aug 21 · 9am–1pm', 20, 14, 'None', 'open'),
  ('a1000000-0000-0000-0000-000000000006', (select id from causes where slug = 'health'),
   'First Aid Training Assistant', 'Help set up and assist a first-aid training session for community volunteers.', '/img/detail-hero-celebration.jpg', 'Sabon Gari, Kaduna', 10.5205, 7.4360,
   '2026-08-25 10:00+01', '2026-08-25 13:00+01', 'Tue, Aug 25 · 10am–1pm', 15, 15, 'None', 'open'),

  -- Enugu Women's Collective — community
  ('a1000000-0000-0000-0000-000000000007', (select id from causes where slug = 'community'),
   'Market-Day Support Stall', 'Help staff a support stall on market day — signposting, translation, childcare.', '/img/card-3-enugu-women.jpg', 'Ogui Road, Enugu', 6.4483, 7.5136,
   '2026-08-22 08:00+01', '2026-08-22 13:00+01', 'Sat, Aug 22 · 8am–1pm', 12, 7, 'None', 'open'),
  ('a1000000-0000-0000-0000-000000000007', (select id from causes where slug = 'community'),
   'Small Business Skills Circle', 'Facilitate a peer-support session for women running small businesses.', '/img/avatar-2-lagos-women.jpg', 'Ogui Road, Enugu', 6.4470, 7.5120,
   '2026-08-27 16:00+01', '2026-08-27 18:00+01', 'Thu, Aug 27 · 4–6pm', 10, 3, 'None', 'open'),
  ('a1000000-0000-0000-0000-000000000007', (select id from causes where slug = 'community'),
   'Community Clean-Water Point Repair', 'Assist local technicians repairing a shared borehole and water point.', '/img/hero-1-lagos-market.jpg', 'New Haven, Enugu', 6.4577, 7.5087,
   '2026-08-29 08:00+01', '2026-08-29 12:00+01', 'Sat, Aug 29 · 8am–12pm', 8, 8, 'Comfortable with light manual work', 'open'),
  ('a1000000-0000-0000-0000-000000000007', (select id from causes where slug = 'community'),
   'Youth Mentorship Meetup', 'Join a casual mentorship meetup pairing volunteers with local youth.', '/img/card-2-village-street-kids.jpg', 'Ogui Road, Enugu', 6.4490, 7.5145,
   '2026-08-30 15:00+01', '2026-08-30 17:00+01', 'Sun, Aug 30 · 3–5pm', 14, 6, 'None', 'open');
