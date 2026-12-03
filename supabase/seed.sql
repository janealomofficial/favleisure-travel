-- Seed data for FavLeisure Travel (original copy, license-safe Unsplash photography)

-- 1. Authors
insert into authors (id, name, avatar_url, bio) values
  ('11111111-1111-4111-8111-111111111101', 'Elena Vance', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80', 'Lead route designer for the Mediterranean and Nordic fjords, previously a cartographer in Oslo.'),
  ('11111111-1111-4111-8111-111111111102', 'Kenji Takahashi', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80', 'Cultural historian and small-group host specializing in Kyoto craft workshops and mountain trails.')
on conflict (id) do nothing;

-- 2. Blog Categories
insert into blog_categories (id, name, slug) values
  ('22222222-2222-4222-8222-222222222201', 'Slow Travel', 'slow-travel'),
  ('22222222-2222-4222-8222-222222222202', 'Field Notes', 'field-notes'),
  ('22222222-2222-4222-8222-222222222203', 'Packing & Prep', 'packing-prep'),
  ('22222222-2222-4222-8222-222222222204', 'Food & Craft', 'food-craft')
on conflict (id) do nothing;

-- 3. Destinations (5)
insert into destinations (
  id, slug, name, region, country, tagline, summary, description,
  hero_image, hero_alt, gallery, from_price, duration_days, trip_type, best_time,
  is_featured, sort_order, status, seo_title, seo_description
) values
(
  '33333333-3333-4333-8333-333333333301',
  'santorini',
  'Santorini & Cyclades',
  'Mediterranean',
  'Greece',
  'Whitewashed cliff trails and quiet caldera coves',
  'Walk volcanic footpaths between cliffside villages, sail into sheltered coves, and dine at family-run tavernas far from the cruise crowds.',
  '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Beyond the postcard overlooks, the Cyclades reward travelers who move at walking pace. Our routes pair quiet morning ridge trails with afternoon swims off wooden caiques and evenings in hillside vineyards."}]}]}'::jsonb,
  'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1600&q=80',
  'Whitewashed buildings perched above the deep blue Aegean caldera in Santorini',
  '[{"url":"https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?auto=format&fit=crop&w=1200&q=80","alt":"Blue dome church overlooking the Aegean Sea"},{"url":"https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80","alt":"Sunlit cobblestone lane in a Cycladic village"}]'::jsonb,
  1890, 7, 'Guided trip', 'May to October',
  true, 1, 'published',
  'Santorini & Cyclades Small Group Tours',
  'Explore Santorini and the quiet Cyclades on foot and by sailboat with a small group.'
),
(
  '33333333-3333-4333-8333-333333333302',
  'patagonia',
  'Patagonia',
  'South America',
  'Chile & Argentina',
  'Granite spires, lenga forests, and glacial lakes',
  'Cross windswept steppe and ancient beech forests beneath Fitz Roy and Paine Grande with local mountain guides and cozy estancia stays.',
  '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Patagonia is vast, dramatic, and surprisingly intimate when explored from trailhead refugios and working estancias. We time our hikes for clear morning light on the granite towers and linger over wood-fired dinners."}]}]}'::jsonb,
  'https://images.unsplash.com/photo-1531761535209-180857e963b9?auto=format&fit=crop&w=1600&q=80',
  'Granite mountain peaks rising above a turquoise glacial lake in Patagonia',
  '[{"url":"https://images.unsplash.com/photo-1518182170546-07661fd94144?auto=format&fit=crop&w=1200&q=80","alt":"Winding trail through golden Patagonian valleys"},{"url":"https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80","alt":"Morning mist over southern Andean ridges"}]'::jsonb,
  2890, 10, 'Guided trek', 'November to March',
  true, 2, 'published',
  'Patagonia Small Group Treks',
  'Hike beneath the granite spires of Chile and Argentina with expert local mountain guides.'
),
(
  '33333333-3333-4333-8333-333333333303',
  'moorea',
  'Moorea Lagoon',
  'South Pacific',
  'French Polynesia',
  'Emerald volcanic ridges and coral-garden lagoons',
  'Paddle outrigger canoes at sunrise, snorkel over healthy coral gardens, and stay in locally owned reefside bungalows.',
  '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Just across the channel from Tahiti, Moorea feels unhurried and deeply connected to the water. Our small-group week blends gentle ridge hikes, reef conservation swims, and open-air Polynesian cooking."}]}]}'::jsonb,
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80',
  'Clear turquoise tropical lagoon lapping onto a quiet white-sand shore',
  '[{"url":"https://images.unsplash.com/photo-1505881502353-a1986add3762?auto=format&fit=crop&w=1200&q=80","alt":"Volcanic green peaks behind a calm South Pacific bay"},{"url":"https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80","alt":"Snorkeler gliding above bright reef fish"}]'::jsonb,
  2650, 8, 'Island & wellness', 'May to October',
  true, 3, 'published',
  'Moorea Lagoon Small Group Trips',
  'Paddle, snorkel, and unwind in Moorea with local reef guides and boutique stays.'
),
(
  '33333333-3333-4333-8333-333333333304',
  'lofoten',
  'Lofoten & Fjords',
  'Nordics',
  'Norway',
  'Arctic granite peaks rising straight from the sea',
  'Stay in restored red fishermen cabins, hike coastal ridges under endless summer light, and kayak quiet Arctic bays.',
  '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Above the Arctic Circle, the Lofoten archipelago pairs dramatic alpine ridgelines with calm, glassy fjords. We travel in small vans, pausing for coastal saunas, wild-caught cod, and midnight sun walks."}]}]}'::jsonb,
  'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1600&q=80',
  'Calm Nordic fjord lake beneath steep mountain peaks in Lofoten',
  '[{"url":"https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80","alt":"Steep mountain ridge above a Norwegian fjord"},{"url":"https://images.unsplash.com/photo-1520769945061-0a448c463865?auto=format&fit=crop&w=1200&q=80","alt":"Midnight sun light along a Nordic mountain ridge"}]'::jsonb,
  2450, 7, 'Guided trip', 'June to September',
  true, 4, 'published',
  'Lofoten & Norwegian Fjords Tours',
  'Discover Arctic Norway in a small group with fjord kayaking, ridge walks, and rorbuer stays.'
),
(
  '33333333-3333-4333-8333-333333333305',
  'kyoto',
  'Kyoto & Cedar Valleys',
  'East Asia',
  'Japan',
  'Moss gardens, wooden machiya lanes, and quiet mountain inns',
  'Walk cedar-lined pilgrimage paths, visit neighborhood ceramics studios, and spend two nights in a family-run mountain ryokan.',
  '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Kyoto reveals its calmest side early in the morning and along the forested valleys just beyond the city. Our cultural journey balances temple gardens, artisan workshops, and slow rail travel."}]}]}'::jsonb,
  'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1600&q=80',
  'Traditional wooden pagoda and autumn maple trees in Kyoto',
  '[{"url":"https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1200&q=80","alt":"Lantern-lit wooden street in historic Kyoto at dusk"},{"url":"https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=1200&q=80","alt":"Peaceful moss garden and stone path"}]'::jsonb,
  2950, 9, 'Cultural journey', 'March to May & Oct to Nov',
  true, 5, 'published',
  'Kyoto & Cedar Valleys Small Group Tours',
  'Experience Kyoto gardens, artisan studios, and mountain ryokans in a group of ten.'
)
on conflict (id) do nothing;

-- 4. Tours (5)
insert into tours (
  id, slug, title, category, summary, description, destination_id,
  duration_days, max_group_size, price_from, currency, rating, review_count,
  difficulty, accommodation, meeting_point, languages, best_time, departures,
  cancellation_note, highlights, included, not_included,
  hero_image, hero_alt, gallery, is_featured, is_popular, sort_order, status,
  seo_title, seo_description
) values
(
  '44444444-4444-4444-8444-444444444401',
  'aegean-caldera-sailing-week',
  'Aegean Caldera & Island Trails',
  'Islands',
  'Seven days walking ancient cliff paths in Santorini and sailing quiet Cycladic coves with local skippers.',
  '{"type":"doc","content":[{"type":"paragraph","text":"Designed for travelers who want the beauty of the Cyclades without the rush. We base ourselves in small, locally owned guesthouses and spend three full days under sail."}]}'::jsonb,
  '33333333-3333-4333-8333-333333333301',
  7, 10, 1890, 'USD', 4.9, 142,
  'Easy to Moderate', 'Boutique cliffside guesthouses (6 nights)', 'Santorini Port or Fira Square at 15:00',
  array['English', 'Greek'], 'May to October', 'Weekly departures May–Oct',
  'Free date changes up to 30 days before departure.',
  array[
    'Sunrise ridge walk from Fira to Oia before day-trippers arrive',
    'Full-day traditional wooden boat sail around Thirassia and hot springs',
    'Private tasting at a 4th-generation volcanic soil vineyard',
    'Guided sea-kayak paddle beneath towering red and white cliffs'
  ],
  array[
    '6 nights boutique Cycladic accommodation',
    'Daily breakfast and 4 home-cooked Mediterranean dinners',
    'Full-day private sailing excursion with lunch',
    'All island ferry transfers and luggage handling',
    'Local English-speaking trip host throughout',
    'Guided sea-kayaking session with all gear'
  ],
  array[
    'International flights to Athens or Santorini',
    'Lunches on free afternoons',
    'Personal travel insurance'
  ],
  'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1600&q=80',
  'Santorini whitewashed cliffside overlooking the Aegean Sea',
  '[{"url":"https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?auto=format&fit=crop&w=1200&q=80","alt":"Cycladic chapel dome by the sea"},{"url":"https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80","alt":"Quiet morning alley in Santorini"}]'::jsonb,
  true, true, 1, 'published',
  'Aegean Caldera & Island Trails (7 Days)',
  'Seven-day small-group sailing and walking tour in Santorini and the Cyclades.'
),
(
  '44444444-4444-4444-8444-444444444402',
  'patagonia-granite-spires-trek',
  'Patagonia Granite Spires Trek',
  'Adventure',
  'Ten days hiking beneath Fitz Roy and Torres del Paine, pairing alpine trails with warm estancia hospitality.',
  '{"type":"doc","content":[{"type":"paragraph","text":"An active yet comfortable crossing of southern Patagonia. Daypacks only on every hike while our support vehicle transfers your main bag between lodges."}]}'::jsonb,
  '33333333-3333-4333-8333-333333333302',
  10, 10, 2890, 'USD', 4.9, 98,
  'Challenging', 'Mountain lodges and working estancias (9 nights)', 'El Calafate Airport (FTE) at 13:00',
  array['English', 'Spanish'], 'November to March', 'Bi-weekly Nov–Mar',
  'Free date changes up to 45 days before departure.',
  array[
    'Day hike to Laguna de los Tres with views of Mount Fitz Roy',
    'Walk along the Perito Moreno glacier boardwalk and boat approach',
    'Two days exploring Torres del Paine French Valley with daypacks only',
    'Traditional Patagonian lamb asado dinner at a family estancia'
  ],
  array[
    '9 nights in mountain lodges and estancias',
    'All breakfasts, trail lunches, and 7 evening meals',
    'Certified bilingual mountain guides',
    'All national park entrance fees and private transfers',
    'Luggage transport between trailheads',
    'Trekking poles available on loan'
  ],
  array[
    'International and domestic flights',
    'Alcoholic beverages and personal snacks',
    'Comprehensive medical and evacuation insurance'
  ],
  'https://images.unsplash.com/photo-1531761535209-180857e963b9?auto=format&fit=crop&w=1600&q=80',
  'Patagonia granite mountains reflected in an alpine lake',
  '[{"url":"https://images.unsplash.com/photo-1518182170546-07661fd94144?auto=format&fit=crop&w=1200&q=80","alt":"Patagonia hiking trail"},{"url":"https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80","alt":"Southern Andes mountain ridge"}]'::jsonb,
  true, true, 2, 'published',
  'Patagonia Granite Spires Trek (10 Days)',
  'Ten-day guided small-group trek across El Chalten and Torres del Paine.'
),
(
  '44444444-4444-4444-8444-444444444403',
  'moorea-coral-lagoon-retreat',
  'Moorea Coral & Lagoon Retreat',
  'Wellness',
  'Eight unhurried days of sunrise outrigger paddles, reef snorkels, and Polynesian culinary workshops.',
  '{"type":"doc","content":[{"type":"paragraph","text":"Built for deep rest and ocean connection. Stay in garden and beach bungalows steps from calm lagoon waters."}]}'::jsonb,
  '33333333-3333-4333-8333-333333333303',
  8, 8, 2650, 'USD', 4.8, 64,
  'Easy', 'Reefside boutique bungalows (7 nights)', 'Papeete Ferry Terminal at 11:00',
  array['English', 'French'], 'May to October', 'Monthly departures May–Oct',
  'Free date changes up to 30 days before departure.',
  array[
    'Sunrise outrigger canoe session with local Tahitian paddlers',
    'Marine-biologist led snorkel tour of Moorea coral restoration gardens',
    'Guided hike to Belvedere Lookout through pineapple valleys',
    'Open-air Tahitian poisson cru and tropical fruit cooking class'
  ],
  array[
    '7 nights in locally owned reefside bungalows',
    'Daily tropical breakfast and 5 group dinners',
    'Round-trip ferry tickets from Tahiti',
    'Snorkeling gear, reef-safe sunscreen, and paddleboards',
    'Guided coral conservation workshop',
    'Dedicated trip host and local naturalist'
  ],
  array[
    'Flights to Papeete (PPT)',
    'Optional spa treatments',
    'Travel insurance'
  ],
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80',
  'Turquoise lagoon and palm-lined beach in Moorea',
  '[{"url":"https://images.unsplash.com/photo-1505881502353-a1986add3762?auto=format&fit=crop&w=1200&q=80","alt":"Green volcanic peaks of Moorea"},{"url":"https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80","alt":"Snorkeling in crystal clear coral waters"}]'::jsonb,
  false, true, 3, 'published',
  'Moorea Coral & Lagoon Retreat (8 Days)',
  'Eight-day small-group island wellness and lagoon retreat in French Polynesia.'
),
(
  '44444444-4444-4444-8444-444444444404',
  'lofoten-arctic-fjords-voyage',
  'Lofoten Arctic Fjords & Cabins',
  'Adventure',
  'Seven days of coastal ridge hikes, sea kayaking, and wood-fired fjord saunas above the Arctic Circle.',
  '{"type":"doc","content":[{"type":"paragraph","text":"Experience Norway at human scale. We sleep in restored fishermen cabins over the water and travel in a comfortable 9-seat van."}]}'::jsonb,
  '33333333-3333-4333-8333-333333333304',
  7, 8, 2450, 'USD', 4.9, 87,
  'Moderate', 'Restored rorbuer cabins over the water (6 nights)', 'Svolvaer Airport (SVJ) at 14:30',
  array['English', 'Norwegian'], 'June to September', 'Weekly June–September',
  'Free date changes up to 30 days before departure.',
  array[
    'Guided ridge hike up Reinebringen for panoramic fjord views',
    'Half-day sea-kayak paddle among granite skerries and sea eagles',
    'Private floating sauna and cold Arctic plunge in Henningsvaer',
    'Midnight sun coastal walk along white-sand Haukland Beach'
  ],
  array[
    '6 nights in historic overwater rorbuer cabins',
    'Daily Nordic breakfast and 4 seafood-focused dinners',
    'Private small-group van transport throughout Lofoten',
    'Sea kayaking tour with drysuits and guide',
    'Floating sauna session',
    'Trip host and local hiking guide'
  ],
  array[
    'Flights to Svolvaer',
    'Lunches and snacks',
    'Alcoholic drinks'
  ],
  'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1600&q=80',
  'Calm Arctic fjord and boat beneath steep peaks in Lofoten, Norway',
  '[{"url":"https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80","alt":"Steep mountain ridge in northern Norway"},{"url":"https://images.unsplash.com/photo-1520769945061-0a448c463865?auto=format&fit=crop&w=1200&q=80","alt":"Golden light over Arctic peaks"}]'::jsonb,
  true, true, 4, 'published',
  'Lofoten Arctic Fjords & Cabins (7 Days)',
  'Seven-day Arctic Norway adventure with ridge hikes, kayaking, and rorbuer cabins.'
),
(
  '44444444-4444-4444-8444-444444444405',
  'kyoto-artisans-and-cedar-trails',
  'Kyoto Artisans & Cedar Trails',
  'Culture',
  'Nine days exploring hidden moss temples, ceramics studios, and cedar mountain villages by foot and train.',
  '{"type":"doc","content":[{"type":"paragraph","text":"A thoughtful cultural journey led by local historians and craftspeople. Max 10 guests so we can enter intimate tea rooms and family workshops."}]}'::jsonb,
  '33333333-3333-4333-8333-333333333305',
  9, 10, 2950, 'USD', 5.0, 115,
  'Easy to Moderate', 'Boutique machiya townhouse & mountain ryokan (8 nights)', 'Kyoto Station Central Exit at 15:00',
  array['English', 'Japanese'], 'March to May & Oct to Nov', 'Spring & Autumn departures',
  'Free date changes up to 30 days before departure.',
  array[
    'Private morning tea ceremony in a 300-year-old Kyoto garden',
    'Hands-on kintsugi and ceramics studio visit with a master potter',
    'Day walk along the cedar-shaded Kurama to Kibune mountain trail',
    'Two nights in an onsen ryokan with multi-course kaiseki dinners'
  ],
  array[
    '6 nights boutique Kyoto hotel + 2 nights mountain ryokan',
    'Daily breakfast and 5 curated dinners including kaiseki',
    'All local train, bus, and luggage forwarding fees',
    'Private tea ceremony and artisan studio workshops',
    'All temple and garden entrance tickets',
    'Bilingual cultural guide throughout'
  ],
  array[
    'International airfare to Osaka/Tokyo',
    'Shinkansen bullet train from Tokyo if arriving separately',
    'Travel insurance'
  ],
  'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1600&q=80',
  'Historic wooden pagoda framed by autumn foliage in Kyoto',
  '[{"url":"https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1200&q=80","alt":"Evening lanterns in Gion, Kyoto"},{"url":"https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=1200&q=80","alt":"Quiet moss temple path"}]'::jsonb,
  false, false, 5, 'published',
  'Kyoto Artisans & Cedar Trails (9 Days)',
  'Nine-day small-group cultural tour of Kyoto gardens, craft studios, and mountain ryokans.'
)
on conflict (id) do nothing;

-- 5. Tour Itineraries (4 blocks per tour)
insert into tour_itinerary (tour_id, day_label, title, description, sort_order) values
  ('44444444-4444-4444-8444-444444444401', 'Day 1', 'Arrive in Fira & Welcome Caldera Dinner', 'Settle into our cliffside guesthouse overlooking the Aegean. Meet your trip host and fellow travelers over a slow meze dinner on a quiet terrace.', 1),
  ('44444444-4444-4444-8444-444444444401', 'Day 2 to 3', 'Caldera Ridge Walk & Volcanic Vineyards', 'Walk the scenic coastal path from Fira to Oia in crisp morning light, then spend day three tasting crisp Assyrtiko wines grown in volcanic ash.', 2),
  ('44444444-4444-4444-8444-444444444401', 'Day 4 to 5', 'Under Sail Around Thirassia & Sea Kayaking', 'Board a traditional wooden boat to swim in secluded coves and warm mineral springs, followed by a guided sea-kayak paddle along southern sea caves.', 3),
  ('44444444-4444-4444-8444-444444444401', 'Day 6 to 7', 'Pyrgos Village Craft & Farewell Breakfast', 'Wander the medieval lanes of Pyrgos with a local baker, enjoy a final sunset dinner, and depart after a relaxed morning breakfast.', 4),

  ('44444444-4444-4444-8444-444444444402', 'Day 1 to 2', 'El Calafate & Perito Moreno Glacier', 'Gather in El Calafate and spend day two watching icebergs calve from the panoramic walkways of Perito Moreno before heading north.', 1),
  ('44444444-4444-4444-8444-444444444402', 'Day 3 to 5', 'El Chalten & Mount Fitz Roy Trails', 'Three days based in Argentina''s trekking capital, hiking through lenga forests to Laguna de los Tres and Cerro Torre.', 2),
  ('44444444-4444-4444-8444-444444444402', 'Day 6 to 8', 'Crossing to Chile & Torres del Paine', 'Cross the steppe into Chile for three days exploring the French Valley, turquoise lakes, and guanaco-dotted plains.', 3),
  ('44444444-4444-4444-8444-444444444402', 'Day 9 to 10', 'Estancia Stay & Departure', 'Share a wood-fired farewell dinner at a historic Patagonian estancia before morning transfers to the airport.', 4),

  ('44444444-4444-4444-8444-444444444403', 'Day 1 to 2', 'Ferry to Moorea & Lagoon Orientation', 'Cross from Tahiti into Opunohu Bay, settle into your reefside bungalow, and enjoy a gentle sunset paddle.', 1),
  ('44444444-4444-4444-8444-444444444403', 'Day 3 to 4', 'Coral Gardens & Belvedere Ridge', 'Snorkel with a local marine biologist over thriving coral nurseries, then hike shaded trails to the volcanic Belvedere lookout.', 2),
  ('44444444-4444-4444-8444-444444444403', 'Day 5 to 6', 'Outrigger Sunrise & Polynesian Kitchen', 'Join local paddlers at dawn and learn traditional poisson cru preparation with fresh coconut milk and lime.', 3),
  ('44444444-4444-4444-8444-444444444403', 'Day 7 to 8', 'Free Lagoon Day & Return Ferry', 'Spend a slow final day swimming from your terrace before taking the morning ferry back to Papeete.', 4),

  ('44444444-4444-4444-8444-444444444404', 'Day 1', 'Arrival in Svolvaer & Harbor Walk', 'Meet your guide in Svolvaer and settle into waterfront fishermen cabins for a welcoming Nordic fish stew.', 1),
  ('44444444-4444-4444-8444-444444444404', 'Day 2 to 3', 'Henningsvaer Sea Kayaking & Floating Sauna', 'Paddle between granite islands beneath circling sea eagles, then warm up in a wood-fired sauna moored in the harbor.', 2),
  ('44444444-4444-4444-8444-444444444404', 'Day 4 to 5', 'Reinebringen Ridge & Arctic Beaches', 'Climb the stone steps of Reinebringen for iconic fjord panoramas and stroll white-sand Haukland Beach under midnight sun.', 3),
  ('44444444-4444-4444-8444-444444444404', 'Day 6 to 7', 'Nusfjord Fishing Village & Departure', 'Explore one of Norway''s best-preserved wooden fishing villages before transferring back to Svolvaer Airport.', 4),

  ('44444444-4444-4444-8444-444444444405', 'Day 1 to 2', 'Kyoto Gardens & Evening Gion Walk', 'Arrive in Kyoto, walk quiet neighborhood canals, and take an evening stroll through historic wooden teahouse lanes.', 1),
  ('44444444-4444-4444-8444-444444444405', 'Day 3 to 5', 'Ceramics Studios & Private Tea Ceremony', 'Visit master potters in Gojozaka, try kintsugi gold-joinery, and share matcha in a peaceful 17th-century garden.', 2),
  ('44444444-4444-4444-8444-444444444405', 'Day 6 to 7', 'Kurama Cedar Trail & Mountain Ryokan', 'Hike beneath towering cedars from Kurama to Kibune and soak in mineral hot springs at our family-run ryokan.', 3),
  ('44444444-4444-4444-8444-444444444405', 'Day 8 to 9', 'Arashiyama Bamboo Dawn & Farewell', 'Visit western bamboo groves at sunrise before a final market breakfast and onward train connections.', 4);

-- 6. Blog Posts (4 posts, 600+ words each)
insert into posts (
  id, slug, title, excerpt, content_html, cover_image, cover_alt,
  category_id, author_id, read_minutes, tags, destination_id,
  is_featured, status, published_at, seo_title, seo_description
) values
(
  '55555555-5555-4555-8555-555555555501',
  'why-six-nights-in-one-place-beats-four-countries',
  'Why six nights in one place beats four countries in a week',
  'Slowing down lets you learn the name of the morning baker, catch the quiet hours after day-trippers leave, and return home actually rested.',
  '<h2>The myth of seeing everything</h2><p>Most travelers start planning a trip with a map and a highlighter, trying to connect as many famous dots as possible before their return flight. On paper, ticking off four cities in seven days looks efficient. In practice, it turns a vacation into a series of train platforms, suitcase zippers, and rushed museum queues where every neighborhood blurs into the next.</p><p>When we design a small-group route at FavLeisure Travel, we start by cutting the itinerary in half. Instead of sleeping in six different beds, we anchor the week in one or two carefully chosen places. That single shift changes the entire texture of a journey: you unpack once, you learn which café opens before seven, and you stop checking your watch every forty minutes.</p><h2>What happens on day three</h2><p>In almost every destination, the magic begins on the third morning. On day one, you are adjusting to the light and the timezone. On day two, you see the headline landmarks. By day three, your shoulders drop. You know how the local ferry schedule works. You recognize the hillside trail without opening a map app. You have time to linger over lunch because you do not have a three-hour drive waiting afterward.</p><p>In Santorini, for example, most visitors arrive for a single afternoon, crowd the main promenade at sunset, and leave before breakfast. Staying six nights lets you walk the caldera ridge at dawn when the stone is still cool, spend a whole afternoon swimming off a wooden boat near Thirassia, and talk with a third-generation winemaker without glancing at a departure clock.</p><h2>Leaving room for weather and serendipity</h2><p>Mountain and island regions run on weather, not spreadsheets. In Patagonia or the Lofoten Islands, a rigid one-night-per-town schedule means a single rainy morning can erase your only chance at a ridge hike. When you stay three or four nights in one valley, you gain flexibility. If Tuesday brings low clouds, you spend it in a warm bakery or coastal sauna and save the summit walk for Wednesday''s clear sky.</p><p>Serendipity also needs unscheduled hours. The best travel memories rarely appear on a confirmation email: an impromptu invitation to taste fresh figs from a garden wall, a quiet conversation with a ceramicist in Kyoto, or a pod of dolphins surfacing beside your kayak in Moorea. None of those moments happen when you are racing to catch a 10:15 checkout.</p><h2>How to plan a slower itinerary yourself</h2><p>First, choose a single region rather than an entire country. Second, aim for at least three nights per stop—and four or five if there are day hikes or boat trips involved. Third, protect at least two afternoons with nothing booked at all. Finally, travel in a small group or with local hosts who already know the back roads, so you spend your energy on the place rather than on logistics.</p><p>You will see fewer pin drops on a map, and you will remember ten times more of every place you actually stood.</p>',
  'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1600&q=80',
  'Calm mountain lake reflecting morning light with a wooden boat',
  '22222222-2222-4222-8222-222222222201',
  '11111111-1111-4111-8111-111111111101',
  5,
  array['slow travel', 'itinerary', 'mindful'],
  '33333333-3333-4333-8333-333333333301',
  true, 'published', now() - interval '12 days',
  'Why six nights in one place beats four countries',
  'How slowing down your itinerary transforms small-group travel.'
),
(
  '55555555-5555-4555-8555-555555555502',
  'morning-light-on-the-fitz-roy-trail',
  'Morning light on the Fitz Roy trail: field notes from El Chalten',
  'Packing layers for four seasons in one afternoon, and why setting an early alarm in southern Patagonia is always worth it.',
  '<h2>Before the wind wakes up</h2><p>In El Chalten, the wind has a personality. Locals check the forecast not just for rain, but for gusts—because in southern Patagonia, calm mornings are a gift you never waste. At 5:30 a.m., the village streets are silent except for the crunch of gravel under trekking boots and the faint smell of woodsmoke drifting from bakery chimneys.</p><p>Entering the Los Glaciares trailhead in pre-dawn blue light feels like stepping into another century. The lenga beech trees shelter the first hour of climbing, their twisted branches draped in pale green moss. As the sky shifts from slate to pale rose, the granite needles of Mount Fitz Roy begin to catch the first sun while the valley floor below remains in deep shadow.</p><h2>Dressing for four seasons in six hours</h2><p>Patagonian weather teaches humility quickly. Even on a clear summer morning in January, you can experience warm sunshine in a sheltered meadow, brisk sleet on an exposed moraine, and thirty-knot gusts at the lake overlook—all before lunch. The secret is never a single heavy jacket, but a breathable layering system you can adjust without stopping for long.</p><p>Our guides swear by a lightweight merino base layer, a grid-fleece midlayer, a windproof hardshell, and thin liner gloves tucked into a hip-belt pocket. Keeping a thermos of hot mate or tea in your daypack turns a chilly ridge break into one of the best moments of the walk.</p><h2>Why we hike with daypacks only</h2><p>Multi-day trekking does not have to mean hauling forty pounds of gear over steep passes. On our Patagonia routes, travelers carry only water, layers, camera, and trail lunch while our logistics team moves main luggage between comfortable lodges and estancias. You arrive at the viewpoint fresher, protect your knees on the descent, and still have energy at dusk to share stories over grilled vegetables and Malbec.</p><p>If you are considering Patagonia for your next big walk, give yourself at least four days in the Fitz Roy basin alone. One clear morning at Laguna de los Tres stays with you for decades.</p>',
  'https://images.unsplash.com/photo-1518182170546-07661fd94144?auto=format&fit=crop&w=1600&q=80',
  'Golden valley trail leading toward granite peaks in Patagonia',
  '22222222-2222-4222-8222-222222222202',
  '11111111-1111-4111-8111-111111111101',
  5,
  array['patagonia', 'hiking', 'field notes'],
  '33333333-3333-4333-8333-333333333302',
  false, 'published', now() - interval '9 days',
  'Morning light on the Fitz Roy trail',
  'Field notes and packing lessons from hiking El Chalten in southern Patagonia.'
),
(
  '55555555-5555-4555-8555-555555555503',
  'what-to-pack-for-seven-days-in-the-arctic',
  'What to pack for seven days in the Norwegian Arctic',
  'A practical, carry-on-friendly checklist for summer coastal hikes, sea kayaking, and wood-fired fjord saunas.',
  '<h2>The beauty of a single carry-on</h2><p>Packing for the Arctic Circle in summer sounds intimidating until you realize you do not need expedition parkas—just smart, quick-drying layers. Because our Lofoten trips move by small van and include cabins with drying racks, a 40-liter carry-on duffel or backpack is more than enough for seven full days.</p><h2>Footwear that handles granite and boardwalks</h2><p>Lofoten trails are short in distance but steep in character, often weaving over wet granite slabs, wooden boardwalks, and coastal turf. Trail-running shoes with sticky rubber soles or lightweight broken-in hiking boots are ideal. Pair them with three pairs of cushioned merino wool socks, and bring a pair of slip-on wool clogs or sandals for relaxing inside the rorbuer cabins.</p><h2>Layers for ridge wind and midnight sun</h2><p>Even in July, temperatures hover between 10°C and 18°C, and a breeze off the Norwegian Sea can feel brisk at the top of Reinebringen. Pack two merino t-shirts, one long-sleeve thermal top, a light insulated vest or packable down jacket, and a reliable waterproof-breathable rain shell. Do not forget a lightweight sleep mask—the midnight sun is unforgettable on a coastal walk, but a mask helps you sleep deeply afterward.</p><h2>Swimwear for the floating sauna</h2><p>One item travelers occasionally overlook is swimwear. Stepping out of a cedar-scented floating sauna in Henningsvaer straight into crystal-clear Arctic fjord water is a highlight of the week. A quick-dry travel towel and swimwear take up almost no space and guarantee you are ready for the plunge.</p><p>Leave the hairdryer and extra jeans at home; pack a small dry bag for your phone on kayak days, and you will travel light from doorstep to fjord.</p>',
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=80',
  'Alpine mountain ridge and mist in northern Norway',
  '22222222-2222-4222-8222-222222222203',
  '11111111-1111-4111-8111-111111111101',
  4,
  array['packing', 'lofoten', 'norway'],
  '33333333-3333-4333-8333-333333333304',
  false, 'published', now() - interval '5 days',
  'What to pack for seven days in the Norwegian Arctic',
  'A carry-on-friendly packing list for summer hiking and kayaking in Lofoten.'
),
(
  '55555555-5555-4555-8555-555555555504',
  'tea-rooms-and-pottery-kilns-of-kyoto',
  'Inside the quiet tea rooms and pottery kilns of Kyoto',
  'Stepping past the main temple gates into family workshops where clay, cedar, and seasonal sweets tell the story of the city.',
  '<h2>Beyond the famous temple gates</h2><p>Kyoto is home to hundreds of historic temples, and it is easy to spend an entire trip moving from one grand wooden hall to the next. Yet some of the city''s deepest traditions live inside narrow machiya townhouses where third- and fourth-generation artisans still fire kilns, whisk ceremonial matcha, and mend heirloom bowls with gold lacquer.</p><h2>Morning stillness in a neighborhood tea room</h2><p>At nine in the morning, before tour buses reach the eastern hills, a small tatami room overlooking a moss garden feels completely detached from modern speed. Our small groups are welcomed by a tea practitioner who explains not just how matcha is whisked, but why the season''s handmade sweet—shaped like a maple leaf in November or a plum blossom in March—mirrors the garden outside the sliding paper door.</p><p>There is no rush to take photos. You sit on warm tatami, listen to water simmering in an iron kettle, and taste the quiet balance between bitter tea and delicate sugar.</p><h2>A morning at the potter''s wheel in Gojozaka</h2><p>A short walk south brings you to the historic pottery district of Gojozaka. Inside a timber studio smelling of damp clay and cedar shavings, a master ceramicist demonstrates how Kyoto''s thin-walled vessels are thrown and glazed. Visitors try their hand at kintsugi—repairing chipped stoneware with natural lacquer dusted in gold—learning why Japanese craft honors repair rather than hiding it.</p><h2>Walking the cedar trail north of the city</h2><p>To balance city craft with mountain air, we always dedicate a full day to the forested path linking Kurama and Kibune. Beneath towering Japanese cedars, stone lanterns guide you over tree roots to riverside wooden platforms where chilled noodles and mountain vegetables are served above rushing clear water. It is the ideal reminder that Kyoto''s culture has always been shaped by the hills that cradle it.</p>',
  'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1600&q=80',
  'Warm glowing lanterns along a traditional wooden Kyoto street at dusk',
  '22222222-2222-4222-8222-222222222204',
  '11111111-1111-4111-8111-111111111102',
  5,
  array['kyoto', 'craft', 'culture'],
  '33333333-3333-4333-8333-333333333305',
  false, 'published', now() - interval '2 days',
  'Inside the quiet tea rooms and pottery kilns of Kyoto',
  'Discover Kyoto''s artisan studios, tea ceremonies, and cedar mountain trails.'
)
on conflict (id) do nothing;

-- 7. Testimonials (8)
insert into testimonials (name, quote, destination_label, rating, is_visible, sort_order) values
  ('Claire M.', 'Walking the caldera path at sunrise before anyone else was awake felt like having the island to ourselves.', 'Santorini & Cyclades', 5, true, 1),
  ('David K.', 'Our guides knew every weather window in Patagonia and made ten days of trekking feel effortless.', 'Patagonia', 5, true, 2),
  ('Nadia R.', 'Ten travelers was the sweet spot—warm conversation at dinner, yet plenty of quiet space on the trail.', 'Kyoto & Cedar Valleys', 5, true, 3),
  ('Marcus T.', 'The floating sauna in Henningsvaer followed by an Arctic plunge is something I will talk about for years.', 'Lofoten & Fjords', 5, true, 4),
  ('Hannah S.', 'Every guesthouse felt personal and locally rooted, never like a generic tour hotel.', 'Santorini & Cyclades', 5, true, 5),
  ('Owen P.', 'Snorkeling over the coral restoration gardens with a marine biologist made Moorea deeply meaningful.', 'Moorea Lagoon', 5, true, 6),
  ('Priya V.', 'From our first planning call to airport drop-off, the pacing was calm, honest, and thoughtfully organized.', 'Patagonia', 5, true, 7),
  ('Jonas L.', 'The kintsugi workshop and mountain ryokan stay in Kyoto exceeded every expectation we had.', 'Kyoto & Cedar Valleys', 5, true, 8);

-- 8. Site Settings
insert into site_settings (key, value) values
(
  'hero_slides',
  '[
    {
      "id": "slide-1",
      "place": "Santorini",
      "region": "Aegean Islands, Greece",
      "headline": "Walk cliffside trails above a quiet sea.",
      "subcopy": "Small-group sailing and coastal footpaths across the Cyclades, timed for golden morning light.",
      "cta_label": "Explore Santorini",
      "destination_slug": "santorini",
      "image_url": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1920&q=80",
      "image_alt": "Dramatic alpine peaks rising into a clear blue sky",
      "featured_tour_slug": "aegean-caldera-sailing-week",
      "featured_tour_title": "Aegean Caldera & Island Trails",
      "featured_tour_rating": "4.9",
      "featured_tour_meta": "7 days · From $1,890",
      "featured_tour_image": "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?auto=format&fit=crop&w=400&q=80"
    },
    {
      "id": "slide-2",
      "place": "Patagonia",
      "region": "Southern Andes, Chile & Argentina",
      "headline": "Hike granite spires with room to breathe.",
      "subcopy": "Daypacks only beneath Fitz Roy and Torres del Paine, paired with warm estancia dinners.",
      "cta_label": "Explore Patagonia",
      "destination_slug": "patagonia",
      "image_url": "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1920&q=80",
      "image_alt": "Calm alpine lake and mountain peaks under open sky",
      "featured_tour_slug": "patagonia-granite-spires-trek",
      "featured_tour_title": "Patagonia Granite Spires Trek",
      "featured_tour_rating": "4.9",
      "featured_tour_meta": "10 days · From $2,890",
      "featured_tour_image": "https://images.unsplash.com/photo-1518182170546-07661fd94144?auto=format&fit=crop&w=400&q=80"
    },
    {
      "id": "slide-3",
      "place": "Lofoten",
      "region": "Arctic Circle, Norway",
      "headline": "Kayak calm fjords under endless light.",
      "subcopy": "Restored overwater cabins, coastal ridge walks, and wood-fired harbor saunas.",
      "cta_label": "Explore Lofoten",
      "destination_slug": "lofoten",
      "image_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=80",
      "image_alt": "Clean coastal horizon and calm turquoise water",
      "featured_tour_slug": "lofoten-arctic-fjords-voyage",
      "featured_tour_title": "Lofoten Arctic Fjords & Cabins",
      "featured_tour_rating": "4.9",
      "featured_tour_meta": "7 days · From $2,450",
      "featured_tour_image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=400&q=80"
    }
  ]'::jsonb
),
(
  'stats',
  '[
    {"value": 4.9, "suffix": "", "label": "Rated by 2,800 travelers", "decimals": 1},
    {"value": 12, "suffix": "k+", "label": "Travelers hosted", "decimals": 0},
    {"value": 140, "suffix": "+", "label": "Curated destinations", "decimals": 0},
    {"value": 2012, "suffix": "", "label": "Planning trips since", "decimals": 0}
  ]'::jsonb
),
(
  'steps',
  '[
    {
      "number": "01",
      "title": "Tell us how you like to travel",
      "description": "Share your preferred pace, travel window, and what draws you to a place—quiet trails, local kitchens, or time on the water.",
      "image_url": "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80",
      "image_alt": "Traveler sketching a route over a paper map and notebook"
    },
    {
      "number": "02",
      "title": "We design your route",
      "description": "Our regional specialists pair small-group departures or tailor-made itineraries with locally owned stays and trusted guides.",
      "image_url": "https://images.unsplash.com/photo-1526772662000-3f88f10405ff?auto=format&fit=crop&w=1200&q=80",
      "image_alt": "Compass and topographic map laid out on a wooden table"
    },
    {
      "number": "03",
      "title": "Book with confidence",
      "description": "Transparent pricing with zero hidden fees, flexible date changes, and clear packing and prep notes weeks before you fly.",
      "image_url": "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80",
      "image_alt": "Calm alpine lake and wooden dock at sunrise"
    },
    {
      "number": "04",
      "title": "Travel with support",
      "description": "Every departure is backed by on-the-ground local hosts and 24/7 support, so you can simply be present where you are.",
      "image_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
      "image_alt": "Gentle waves along a sun-drenched tropical shoreline"
    }
  ]'::jsonb
),
(
  'contact',
  '{
    "email": "hello@favleisuretravel.com",
    "phone": "+1 (503) 555-0194",
    "city": "Portland, Oregon",
    "map_url": "https://maps.google.com/?q=Portland,OR",
    "promise": "We reply within one working day with ideas, timings and an honest price."
  }'::jsonb
),
(
  'socials',
  '{
    "instagram": "https://instagram.com",
    "youtube": "https://youtube.com",
    "facebook": "",
    "x": ""
  }'::jsonb
),
(
  'about',
  '{
    "headline": "Journeys shaped around how you actually travel",
    "intro": "Since 2012, FavLeisure Travel has designed small-group tours and tailor-made trips for curious travelers who prefer depth over checklists.",
    "story_paragraphs": [
      "We started FavLeisure Travel with a simple frustration: most group tours felt rushed, oversized, and detached from the places they visited, while planning an independent trip across unfamiliar mountain or island regions took dozens of hours.",
      "Our solution was to cap every group at 8 to 12 guests, partner directly with family-run guesthouses and local naturalists, and build itineraries with breathing room. That means early starts when the light is best, unhurried lunches, and multi-night stays that let you settle in."
    ],
    "values": [
      {"title": "Small groups, real connection", "description": "Groups of 6 to 12 travelers keep trails quiet, tables intimate, and logistics nimble."},
      {"title": "Locally rooted stays", "description": "We choose characterful, independently owned lodges, ryokans, and rorbuer over chain hotels."},
      {"title": "Honest, transparent pacing", "description": "Real drive times, clear difficulty ratings, and no surprise add-on fees once you book."}
    ],
    "team": [
      {"name": "Elena Vance", "role": "Head of Route Design", "bio": "Former cartographer designing Mediterranean and Nordic journeys for 12 years.", "avatar_url": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80"},
      {"name": "Kenji Takahashi", "role": "East Asia Specialist", "bio": "Cultural historian curating Kyoto artisan workshops and cedar mountain walks.", "avatar_url": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80"},
      {"name": "Sofia Mendoza", "role": "Andes & Patagonia Lead", "bio": "Certified mountain guide overseeing our southern trekking routes and estancias.", "avatar_url": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80"}
    ]
  }'::jsonb
),
(
  'seo_defaults',
  '{
    "brand_name": "FavLeisure Travel",
    "tagline": "Small group tours and tailor-made journeys shaped around how you like to travel.",
    "default_title": "FavLeisure Travel — Small group tours & tailor-made trips",
    "default_description": "Thoughtfully paced small-group tours and tailor-made journeys across Greece, Patagonia, French Polynesia, Norway, and Japan.",
    "og_image": "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1200&q=80"
  }'::jsonb
)
on conflict (key) do update set value = excluded.value;
