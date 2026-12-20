'use strict';
/* =====================================================
   data.js – all the sample content (trips, reviews, extras)
   Prices are per adult, in Indian Rupees (INR).
   `photos` are optional online photos; if they cannot load,
   a built-in illustrated scene (see scenes.js) is shown instead.
   To use your own pictures, put them in an /images folder and
   replace the URLs, e.g. 'images/goa-1.jpg'.
   ===================================================== */

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const u = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=70`;

const COMMON_INC = [
  'Hotel stay on twin-sharing basis',
  'Daily breakfast',
  'Airport / railway station pick-up and drop (shared)',
  'Sightseeing as per itinerary',
  'Trip coordinator support during the tour'
];
const COMMON_EXC = [
  'Flight / train tickets (add them as an optional extra)',
  'Lunch and dinner (add the meal plan as an optional extra)',
  'Entry tickets, adventure activities and personal expenses',
  '5% GST is added at checkout'
];

const EXTRAS = {
  flight: { label: 'Return flight tickets', price: 6500, note: '₹6,500 per adult (children half)' },
  cab:    { label: 'Private cab for the whole trip', price: 3000, note: '₹3,000 per booking' },
  meals:  { label: 'Meal plan (lunch + dinner)', price: 800, note: '₹800 per person per day (children half)' }
};

const PROMOS = {
  WELCOME10: { pct: 10, label: '10% off your trip' },
  FAMILY5:   { pct: 5,  label: '5% family discount' }
};

const TRIPS = [
  {
    id: 'goa', name: 'Goa Beach Escape', city: 'Goa', state: 'Goa', category: 'Beach',
    price: 12999, oldPrice: 15499, days: 4, nights: 3, rating: 4.6, reviews: 312,
    hotel: 4, hotelName: 'Sea Breeze Resort, Calangute', best: 'Oct – Mar', months: [9,10,11,0,1,2], popular: true,
    tagline: 'Golden sands, sunsets, seafood and Portuguese lanes.',
    desc: 'Four relaxed days in Goa: laze on Calangute and Baga, explore the forts and churches, and finish with a sunset cruise on the Mandovi river.',
    included: COMMON_INC.concat(['Sunset river cruise with live music']),
    excluded: COMMON_EXC,
    itinerary: [
      ['Arrival & Calangute Beach', 'Arrive at Goa, transfer to the resort and check in. Spend the evening at Calangute and Baga beach, with time for beach shacks and street shopping.'],
      ['North Goa Sightseeing', 'Visit Fort Aguada, Sinquerim beach, Chapora Fort and Vagator. Sunset at Anjuna, then free time at the flea market.'],
      ['South Goa & Old Goa', 'Basilica of Bom Jesus, Se Cathedral and the Latin Quarter of Fontainhas. Afternoon at calm Colva beach. Evening river cruise.'],
      ['Leisure & Departure', 'Late breakfast, last-minute shopping for cashews and spices, then transfer to the airport / station.']
    ],
    scene: 'beach', palette: ['#fb923c', '#fde68a', '#22b8cf', '#f4b46a', '#f2d29b'],
    photos: [u('photo-1512343879784-a960bf40e7f2'), u('photo-1507525428034-b723cf961d3e'), u('photo-1519046904884-53103b34b206')]
  },
  {
    id: 'manali', name: 'Manali Snow & Valleys', city: 'Manali', state: 'Himachal Pradesh', category: 'Mountains',
    price: 14999, days: 5, nights: 4, rating: 4.7, reviews: 428,
    hotel: 4, hotelName: 'Pine Crest Hotel, Old Manali', best: 'Dec – Feb, Apr – Jun', months: [0,1,2,3,4,5,9,10,11], popular: true,
    tagline: 'Snow, pine forests and the Beas river.',
    desc: 'A classic Himachal escape with snow play at Solang Valley, the Atal Tunnel to Sissu, temples in the cedar forest and cosy cafés in Old Manali.',
    included: COMMON_INC.concat(['Solang Valley snow-activity entry (basic)', 'Room heater at the hotel']),
    excluded: COMMON_EXC,
    itinerary: [
      ['Arrival in Manali', 'Drive from Chandigarh / Bhuntar to Manali (approx. 8 hrs from Chandigarh). Check in and relax. Evening walk on Mall Road.'],
      ['Hadimba Temple & Old Manali', 'Visit Hadimba Devi Temple in the cedar forest, Manu Temple and Vashisht hot springs. Café hopping in Old Manali.'],
      ['Solang Valley', 'Full day at Solang: snow play, optional skiing, zorbing and ropeway. Hot soup and momos on the slopes.'],
      ['Atal Tunnel & Sissu', 'Drive through the 9 km Atal Tunnel to Sissu and Lahaul valley. Photo stops at the Chandra river. Return by evening.'],
      ['Naggar & Departure', 'Morning visit to Naggar Castle and the Roerich Art Gallery, then drive back for onward travel.']
    ],
    scene: 'mountain', pines: true, snow: true, palette: ['#38bdf8', '#e0f2fe', '#0ea5e9', '#7d94b8', '#2f4a63'],
    photos: [u('photo-1626621341517-bbf3d9990a23'), u('photo-1506905925346-21bda4d32df4'), u('photo-1464822759023-fed622ff2c3b')]
  },
  {
    id: 'jaipur', name: 'Royal Jaipur Heritage Tour', city: 'Jaipur', state: 'Rajasthan', category: 'Heritage',
    price: 11999, days: 3, nights: 2, rating: 4.5, reviews: 276,
    hotel: 4, hotelName: 'Rajputana Haveli, Jaipur', best: 'Oct – Mar', months: [9,10,11,0,1,2], popular: true,
    tagline: 'Palaces, forts and bazaars of the Pink City.',
    desc: 'Walk through the pink-hued streets of Jaipur, climb Amer Fort, shop for jewellery and block-print textiles and enjoy a Rajasthani thali.',
    included: COMMON_INC.concat(['Elephant-free Amer Fort jeep ride', 'Rajasthani welcome drink']),
    excluded: COMMON_EXC,
    itinerary: [
      ['Arrival & Hawa Mahal', 'Check in at the haveli. Afternoon at Hawa Mahal, Jantar Mantar and City Palace. Evening shopping at Johari Bazaar.'],
      ['Amer Fort & Jal Mahal', 'Morning at Amer Fort and the Sheesh Mahal, photo stop at Jal Mahal, then Nahargarh Fort for sunset over the city.'],
      ['Local Markets & Departure', 'Visit Albert Hall Museum, block-printing at Sanganer and a final round of Bapu Bazaar before departure.']
    ],
    scene: 'heritage', palette: ['#f472b6', '#fed7aa', '#38bdf8', '#e07a6a', '#a85a4a'],
    photos: [u('photo-1477587458883-47145ed94245'), u('photo-1599661046289-e31897846e41'), u('photo-1524492412937-b28074a5d7da')]
  },
  {
    id: 'kerala', name: 'Kerala Backwaters & Hills', city: 'Kerala', state: 'Kerala', category: 'Beach',
    price: 17999, oldPrice: 20999, days: 5, nights: 4, rating: 4.8, reviews: 351,
    hotel: 4, hotelName: 'Green Palms Resort, Munnar', best: 'Sep – Mar', months: [8,9,10,11,0,1,2], popular: true,
    tagline: 'Houseboats, tea gardens and spice trails.',
    desc: "God's Own Country in five days: misty tea estates in Munnar, a wildlife boat ride in Thekkady and a night on a private houseboat in Alleppey.",
    included: COMMON_INC.concat(['Overnight houseboat with all meals', 'Periyar lake boat ride']),
    excluded: COMMON_EXC,
    itinerary: [
      ['Arrival at Kochi → Munnar', 'Pick-up from Kochi and a scenic drive to Munnar via waterfalls. Evening at leisure among the tea gardens.'],
      ['Munnar Sightseeing', 'Eravikulam National Park, Mattupetty Dam, Echo Point and a visit to a tea factory with tasting.'],
      ['Thekkady', 'Drive to Thekkady. Spice plantation walk and a boat ride on Periyar Lake. Optional Kathakali show in the evening.'],
      ['Alleppey Houseboat', 'Board your private houseboat at noon. Cruise the backwaters with a freshly cooked Kerala lunch and dinner on deck.'],
      ['Kochi & Departure', 'Disembark after breakfast, drive to Kochi and visit Fort Kochi and the Chinese fishing nets before the airport drop.']
    ],
    scene: 'backwater', palette: ['#86efac', '#fef9c3', '#3aa78a', '#4d9a62', '#256d3f'],
    photos: [u('photo-1602216056096-3b40cc0c9944'), u('photo-1593693397690-362cb9666fc2'), u('photo-1500375592092-40eb2168fd21')]
  },
  {
    id: 'ladakh', name: 'Ladakh Road Trip Adventure', city: 'Leh', state: 'Ladakh', category: 'Adventure',
    price: 28999, days: 7, nights: 6, rating: 4.9, reviews: 197,
    hotel: 3, hotelName: 'Himalayan Retreat, Leh', best: 'May – Sep', months: [4,5,6,7,8], popular: true,
    tagline: 'High passes, blue lakes and monasteries in the sky.',
    desc: 'The ultimate Himalayan journey: Khardung La, Nubra Valley’s sand dunes, Pangong Lake and ancient monasteries. Acclimatisation days are built in.',
    included: COMMON_INC.concat(['Inner Line Permits', 'Oxygen cylinder on the vehicle', 'Camp stay at Nubra Valley']),
    excluded: COMMON_EXC,
    itinerary: [
      ['Arrive in Leh – Acclimatise', 'Land in Leh (3,500 m). Rest all day to adjust to the altitude. Short walk to Leh market in the evening.'],
      ['Leh Local Sightseeing', 'Shanti Stupa, Leh Palace, Hall of Fame and the Magnetic Hill. Visit Sangam, the confluence of Indus and Zanskar.'],
      ['Leh → Nubra via Khardung La', 'Cross Khardung La (5,359 m), one of the highest motorable passes. Camel ride on the Hunder sand dunes.'],
      ['Nubra → Pangong Lake', 'Drive via Shyok river road to Pangong Lake. Sunset by the lake and overnight camp.'],
      ['Pangong → Leh', 'Sunrise at Pangong, then return via Chang La Pass and the Rancho school at Shey.'],
      ['Monasteries Circuit', 'Thiksey, Hemis and Alchi monasteries. Evening free for shopping Pashmina and Ladakhi crafts.'],
      ['Departure', 'Transfer to Leh airport for your flight back.']
    ],
    scene: 'mountain', pines: false, snow: true, palette: ['#1e3a8a', '#fbbf77', '#0ea5e9', '#a8785a', '#5b3f33'],
    photos: [u('photo-1519681393784-d120267933ba'), u('photo-1469474968028-56623f02e42e'), u('photo-1506905925346-21bda4d32df4')]
  },
  {
    id: 'rishikesh', name: 'Rishikesh Rafting & Yoga', city: 'Rishikesh', state: 'Uttarakhand', category: 'Adventure',
    price: 9999, days: 3, nights: 2, rating: 4.4, reviews: 233,
    hotel: 3, hotelName: 'Ganga View Camp, Shivpuri', best: 'Sep – Nov, Feb – May', months: [1,2,3,4,8,9,10], popular: true,
    tagline: 'River rapids, riverside camps and evening aarti.',
    desc: 'The yoga capital of the world doubles as India’s adventure hub. Raft the Ganga, sleep in a riverside camp and attend the Triveni Ghat aarti.',
    included: COMMON_INC.concat(['16 km white-water rafting', 'Riverside camp stay with bonfire']),
    excluded: COMMON_EXC,
    itinerary: [
      ['Arrival & Camp Check-in', 'Reach Rishikesh and check in at the riverside camp. Evening bonfire, music and dinner by the Ganga.'],
      ['River Rafting & Laxman Jhula', 'Morning yoga session, then 16 km rafting from Shivpuri to Rishikesh. Afternoon at Laxman Jhula and Ram Jhula. Evening aarti at Triveni Ghat.'],
      ['Beatles Ashram & Departure', 'Visit the Beatles Ashram, enjoy café breakfast and shop for rudraksha and herbal products before departing.']
    ],
    scene: 'river', palette: ['#7dd3fc', '#ecfccb', '#38bdf8', '#5f9a6b', '#2f6f4f'],
    photos: [u('photo-1470071459604-3b5ec3a7fe05'), u('photo-1441974231531-c6227db76b6e'), u('photo-1500530855697-b586d89ba3ee')]
  },
  {
    id: 'andaman', name: 'Andaman Island Paradise', city: 'Port Blair', state: 'Andaman & Nicobar', category: 'Beach',
    price: 24999, days: 6, nights: 5, rating: 4.8, reviews: 164,
    hotel: 4, hotelName: 'Coral Bay Resort, Havelock', best: 'Oct – May', months: [9,10,11,0,1,2,3,4], popular: false,
    tagline: 'Turquoise water, coral reefs and white-sand beaches.',
    desc: 'Island-hop through Port Blair, Havelock and Neil. Snorkel among coral, walk the famous Radhanagar beach and watch a sunset from your resort.',
    included: COMMON_INC.concat(['Ferry tickets between islands', 'Elephant Beach snorkelling (basic)']),
    excluded: COMMON_EXC,
    itinerary: [
      ['Arrive Port Blair', 'Land at Port Blair and visit Cellular Jail. Evening Light & Sound show telling the freedom-struggle story.'],
      ['Port Blair → Havelock', 'Ferry to Havelock Island. Check in and spend the evening at Vijaynagar beach.'],
      ['Radhanagar Beach', 'Morning at Radhanagar, voted among Asia’s best beaches. Afternoon free for swimming and photography.'],
      ['Elephant Beach Water Sports', 'Boat ride to Elephant Beach for snorkelling and glass-bottom boating. Optional scuba diving.'],
      ['Neil Island', 'Ferry to Neil Island: Bharatpur beach, Natural Bridge and Laxmanpur sunset point.'],
      ['Return & Departure', 'Ferry back to Port Blair, shopping for shell crafts and transfer to the airport.']
    ],
    scene: 'beach', palette: ['#60a5fa', '#fef3c7', '#14b8a6', '#2f8f83', '#f5e2b8'],
    photos: [u('photo-1559128010-7c1ad6e1b6a5'), u('photo-1544551763-46a013bb70d5'), u('photo-1507525428034-b723cf961d3e')]
  },
  {
    id: 'udaipur', name: 'Udaipur – City of Lakes', city: 'Udaipur', state: 'Rajasthan', category: 'Heritage',
    price: 13999, oldPrice: 16499, days: 4, nights: 3, rating: 4.7, reviews: 189,
    hotel: 4, hotelName: 'Lake Pichola View Hotel', best: 'Sep – Mar', months: [8,9,10,11,0,1,2], popular: false,
    tagline: 'Romantic palaces floating on shimmering lakes.',
    desc: 'Take a boat ride on Lake Pichola, tour the City Palace and enjoy a rooftop dinner with views of the Lake Palace.',
    included: COMMON_INC.concat(['Lake Pichola boat ride', 'Folk dance show at Bagore Ki Haveli']),
    excluded: COMMON_EXC,
    itinerary: [
      ['Arrival & Fateh Sagar Lake', 'Check in and unwind. Sunset at Fateh Sagar Lake and Saheliyon Ki Bari garden.'],
      ['City Palace & Lake Pichola', 'Guided tour of City Palace, Jagdish Temple and a sunset boat ride on Lake Pichola.'],
      ['Kumbhalgarh & Ranakpur', 'Day trip to Kumbhalgarh Fort with its 36 km wall and the intricate Jain temples of Ranakpur.'],
      ['Shopping & Departure', 'Browse Hathi Pol bazaar for miniature paintings and puppets, then transfer out.']
    ],
    scene: 'heritage', lake: true, palette: ['#818cf8', '#fde68a', '#3b82a8', '#d9a066', '#8c6a4a'],
    photos: [u('photo-1595815771614-ade9d652a65d'), u('photo-1477587458883-47145ed94245'), u('photo-1524492412937-b28074a5d7da')]
  },
  {
    id: 'darjeeling', name: 'Darjeeling Tea & Toy Train', city: 'Darjeeling', state: 'West Bengal', category: 'Mountains',
    price: 15999, days: 4, nights: 3, rating: 4.5, reviews: 142,
    hotel: 3, hotelName: 'Kanchenjunga View Inn', best: 'Mar – May, Oct – Dec', months: [2,3,4,9,10,11], popular: false,
    tagline: 'Sunrise over Kanchenjunga and a ride on the toy train.',
    desc: 'Watch the sun rise over the Himalayas at Tiger Hill, ride the UNESCO toy train and sip first-flush tea straight from the garden.',
    included: COMMON_INC.concat(['Darjeeling Himalayan Railway joy ride', 'Tea garden visit with tasting']),
    excluded: COMMON_EXC,
    itinerary: [
      ['Arrive from Bagdogra / NJP', 'Scenic 3-hour drive up to Darjeeling. Check in and evening stroll at Chowrasta Mall.'],
      ['Tiger Hill Sunrise', 'Pre-dawn drive to Tiger Hill for Kanchenjunga sunrise. Batasia Loop, Ghoom Monastery and the toy train ride.'],
      ['Tea & Zoo', 'Happy Valley Tea Estate, Himalayan Mountaineering Institute, Padmaja Naidu Zoo and Peace Pagoda.'],
      ['Departure', 'Buy Darjeeling tea, then descend to Bagdogra / NJP for onward travel.']
    ],
    scene: 'mountain', pines: true, snow: true, palette: ['#c4b5fd', '#fed7aa', '#a78bfa', '#8b87b5', '#3f4f6b'],
    photos: [u('photo-1544735716-392fe2489ffa'), u('photo-1464822759023-fed622ff2c3b'), u('photo-1506905925346-21bda4d32df4')]
  }
];

/* Sample customer reviews (tripId links a review to a trip) */
const REVIEWS = [
  { tripId: 'goa', name: 'Priya Nair', from: 'Bengaluru', rating: 5, date: 'Nov 2026', text: 'Smooth pick-ups, a lovely resort and the sunset cruise was the highlight. Everything was exactly as promised.' },
  { tripId: 'manali', name: 'Amit Verma', from: 'Delhi', rating: 5, date: 'Jan 2026', text: 'First time seeing snow with the kids and the Solang day was magical. Driver was careful on the mountain roads.' },
  { tripId: 'jaipur', name: 'Sneha Kulkarni', from: 'Pune', rating: 4, date: 'Dec 2025', text: 'Great itinerary for a short weekend. The guide at Amer Fort explained the history brilliantly.' },
  { tripId: 'kerala', name: 'Rohan Mehta', from: 'Mumbai', rating: 5, date: 'Feb 2026', text: 'The houseboat night was unforgettable. Fresh karimeen fry, calm backwaters, and great hotels in Munnar.' },
  { tripId: 'ladakh', name: 'Karan Singh', from: 'Chandigarh', rating: 5, date: 'Aug 2026', text: 'Pangong at sunrise is something I will never forget. The acclimatisation day made all the difference.' },
  { tripId: 'rishikesh', name: 'Ananya Iyer', from: 'Chennai', rating: 4, date: 'Oct 2026', text: 'Rafting was thrilling and the camp bonfire was a great way to meet other travellers. Good value for money.' },
  { tripId: 'andaman', name: 'Vikram Rao', from: 'Hyderabad', rating: 5, date: 'Mar 2026', text: 'Perfect honeymoon trip. Ferries ran on time and Radhanagar beach is as beautiful as the photos.' },
  { tripId: 'udaipur', name: 'Meera Joshi', from: 'Ahmedabad', rating: 5, date: 'Jan 2026', text: 'Our hotel overlooked Lake Pichola. The boat ride at sunset felt like a movie scene.' },
  { tripId: 'darjeeling', name: 'Debashis Roy', from: 'Kolkata', rating: 4, date: 'Nov 2026', text: 'We were lucky with clear skies at Tiger Hill. The toy train ride is a must for kids and adults.' }
];

const CATEGORIES = [
  { name: 'Beach',     icon: '🏖️', blurb: 'Sun, sand & seafood' },
  { name: 'Mountains', icon: '⛰️', blurb: 'Snow peaks & valleys' },
  { name: 'Heritage',  icon: '🏰', blurb: 'Forts, palaces & culture' },
  { name: 'Adventure', icon: '🧗', blurb: 'Rafting, treks & road trips' }
];
