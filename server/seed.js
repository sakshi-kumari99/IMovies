require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Movie = require('./models/Movie');
const Theatre = require('./models/Theatre');
const Screen = require('./models/Screen');
const Show = require('./models/Show');
const Seat = require('./models/Seat');
const Booking = require('./models/Booking');
const Payment = require('./models/Payment');
const Review = require('./models/Review');
const Coupon = require('./models/Coupon');
const { generateSeatsForShow } = require('./utils/seatHelpers');

const getDateString = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

const MOVIES = [
  {
    title: 'Obsidian Protocol',
    slug: 'obsidian-protocol',
    tagline: 'Every signal leaves a shadow.',
    description:
      'When a rogue quantum cipher leaks across four global capitals, a disavowed intelligence operative must outrun her own agency in a relentless 48-hour race through neon rain and shattered alliances.',
    posterUrl: '/images/poster-obsidian.jpg',
    bannerUrl: '/images/banner-obsidian.jpg',
    trailerUrl: 'https://www.youtube.com/embed/Way9Dexny3w',
    genres: ['Action', 'Sci-Fi', 'Thriller'],
    languages: ['English', 'Hindi'],
    formats: ['IMAX', '2D', '4DX'],
    durationMinutes: 142,
    releaseDate: new Date(Date.now() - 8 * 86400000),
    status: 'now_showing',
    ageRating: 'UA 16+',
    imdbRating: 8.6,
    userRatingAvg: 8.9,
    votesCount: 1420,
    director: 'Aarav Menon',
    writers: ['Aarav Menon', 'Elena Rostova'],
    cast: [
      { name: 'Maya Kapoor', role: 'Agent Kira Vance' },
      { name: 'Daniel Cho', role: 'Marcus Reed' },
      { name: 'Vikramaditya Rao', role: 'Director Sen' },
      { name: 'Claire Laurent', role: 'Dr. Sabine' },
    ],
    featured: true,
    trending: true,
    recommended: true,
    promoText: 'Get up to 20% off your next movie with IMOVIES20!',
  },
  {
    title: 'Crimson Echo',
    slug: 'crimson-echo',
    tagline: 'The curtain rises on the final confession.',
    description:
      'Beneath the scarlet spotlights of a crumbling grand opera house, two rival performers become entangled in a haunting web of ambition, forbidden music, and a decades-old crime that refuses to stay silent.',
    posterUrl: '/images/poster-crimson.jpg',
    bannerUrl: '/images/banner-crimson.svg',
    trailerUrl: 'https://www.youtube.com/embed/zSWdZVtXT7E',
    genres: ['Crime', 'Drama', 'Musical'],
    languages: ['English'],
    formats: ['IMAX', '2D', 'Dolby Cinema'],
    durationMinutes: 135,
    releaseDate: new Date(Date.now() - 5 * 86400000),
    status: 'now_showing',
    ageRating: 'A 18+',
    imdbRating: 8.2,
    userRatingAvg: 8.4,
    votesCount: 980,
    director: 'Sienna Vale',
    writers: ['Sienna Vale', 'Noah Mercer'],
    cast: [
      { name: 'Julian Hayes', role: 'Arthur Bell' },
      { name: 'Camille Moreau', role: 'Isolde Vane' },
      { name: 'Rohan Malhotra', role: 'Inspector Verma' },
    ],
    featured: true,
    trending: true,
    recommended: true,
    promoText: 'Flat ₹150 off VIP recliner bookings with VIP150!',
  },
  {
    title: 'Celestial Drift',
    slug: 'celestial-drift',
    tagline: 'Dive beneath twin moons.',
    description:
      'A deep-ocean explorer and a renegade cartographer descend beneath the bioluminescent arches of an uncharted water world to protect an ancient civilization from corporate mining fleets.',
    posterUrl: '/images/poster-celestial.svg',
    bannerUrl: '/images/banner-celestial.svg',
    trailerUrl: 'https://www.youtube.com/embed/d9MyW72ELq0',
    genres: ['Adventure', 'Sci-Fi', 'Fantasy'],
    languages: ['English', 'Hindi', 'Tamil'],
    formats: ['3D', 'IMAX', '4DX'],
    durationMinutes: 164,
    releaseDate: new Date(Date.now() - 12 * 86400000),
    status: 'now_showing',
    ageRating: 'UA 13+',
    imdbRating: 8.8,
    userRatingAvg: 9.0,
    votesCount: 2650,
    director: 'Kenji Takahashi',
    writers: ['Kenji Takahashi', 'Mira Nair-Cole'],
    cast: [
      { name: 'Sofia Alvarez', role: 'Lyra Chen' },
      { name: 'Liam O’Connor', role: 'Capt. Hale' },
      { name: 'Devika Iyer', role: 'Archivist Nila' },
    ],
    featured: true,
    trending: true,
    recommended: true,
    promoText: 'Experience in IMAX 3D • Save ₹100 with FIRST100!',
  },
  {
    title: 'Karmic Dusk',
    slug: 'karmic-dusk',
    tagline: 'Before night falls, justice answers.',
    description:
      'In a sun-scorched fortress town torn by rival dynasties, a silent blacksmith with a forgotten past returns at golden hour to ignite a rebellion that will echo across generations.',
    posterUrl: '/images/poster-karmic.svg',
    bannerUrl: '/images/banner-karmic.svg',
    trailerUrl: 'https://www.youtube.com/embed/JfVOs4VSpmA',
    genres: ['Action', 'Drama'],
    languages: ['Hindi', 'Telugu'],
    formats: ['2D', 'IMAX', 'Dolby Cinema'],
    durationMinutes: 158,
    releaseDate: new Date(Date.now() - 3 * 86400000),
    status: 'now_showing',
    ageRating: 'UA 16+',
    imdbRating: 8.5,
    userRatingAvg: 8.7,
    votesCount: 1840,
    director: 'Siddharth Kulkarni',
    writers: ['Siddharth Kulkarni', 'Ananya Deshmukh'],
    cast: [
      { name: 'Kabir Rathore', role: 'Rudra Dev' },
      { name: 'Nandini Rao', role: 'Meera' },
      { name: 'Arjun Sengupta', role: 'Surya Pratap' },
    ],
    featured: true,
    trending: true,
    recommended: false,
    promoText: 'Weekend blockbuster pass • 20% off with IMOVIES20!',
  },
  {
    title: 'Frostline Zero',
    slug: 'frostline-zero',
    tagline: 'Six researchers. One missing hour.',
    description:
      'Trapped beneath a howling polar blizzard inside a geodesic research station, a team of glaciologists uncovers a radio broadcast recorded from their own future.',
    posterUrl: '/images/poster-frostline.jpg',
    bannerUrl: '/images/poster-frostline.jpg',
    trailerUrl: 'https://www.youtube.com/embed/YoHD9XEInc0',
    genres: ['Thriller', 'Mystery', 'Sci-Fi'],
    languages: ['English'],
    formats: ['2D', 'Dolby Cinema'],
    durationMinutes: 128,
    releaseDate: new Date(Date.now() - 10 * 86400000),
    status: 'now_showing',
    ageRating: 'UA 16+',
    imdbRating: 7.9,
    userRatingAvg: 8.1,
    votesCount: 640,
    director: 'Henrik Solberg',
    writers: ['Henrik Solberg'],
    cast: [
      { name: 'Freya Lindholm', role: 'Dr. Astrid' },
      { name: 'Owen Brooks', role: 'Pilot Grant' },
      { name: 'Tessa Park', role: 'Engineer Lin' },
    ],
    featured: false,
    trending: false,
    recommended: true,
  },
  {
    title: 'Velvet Mirage',
    slug: 'velvet-mirage',
    tagline: 'Some memories only appear in the rain.',
    description:
      'Across three monsoon nights between Mumbai and Tokyo, a jazz archivist and a midnight architect cross paths under glowing umbrellas, chasing letters never meant to be delivered.',
    posterUrl: '/images/poster-velvet.svg',
    bannerUrl: '/images/poster-velvet.svg',
    trailerUrl: 'https://www.youtube.com/embed/0pdqf4P9MB8',
    genres: ['Romance', 'Drama'],
    languages: ['English', 'Hindi'],
    formats: ['2D'],
    durationMinutes: 118,
    releaseDate: new Date(Date.now() - 7 * 86400000),
    status: 'now_showing',
    ageRating: 'U',
    imdbRating: 8.1,
    userRatingAvg: 8.3,
    votesCount: 512,
    director: 'Zoya Merchant',
    writers: ['Zoya Merchant'],
    cast: [
      { name: 'Rhea Sharma', role: 'Aisha' },
      { name: 'Haruto Sato', role: 'Renji' },
    ],
    featured: false,
    trending: false,
    recommended: true,
  },
  {
    title: 'Iron Horizon',
    slug: 'iron-horizon',
    tagline: 'Speed is the only currency left.',
    description:
      'When a solar eclipse plunges the crimson desert into perpetual twilight, a convoy of armored engineers fights across uncharted salt flats toward the last breathable city.',
    posterUrl: '/images/poster-iron.jpg',
    bannerUrl: '/images/poster-iron.jpg',
    trailerUrl: 'https://www.youtube.com/embed/hEJnMQG9ev8',
    genres: ['Action', 'Adventure'],
    languages: ['English', 'Tamil', 'Hindi'],
    formats: ['IMAX', '4DX', '2D'],
    durationMinutes: 149,
    releaseDate: new Date(Date.now() + 14 * 86400000),
    status: 'upcoming',
    ageRating: 'UA 16+',
    imdbRating: 8.4,
    userRatingAvg: 0,
    votesCount: 0,
    director: 'Marco Bellini',
    writers: ['Marco Bellini', 'Karan Gill'],
    cast: [
      { name: 'Zara Khan', role: 'Commander Vex' },
      { name: 'Ethan Cole', role: 'Dax Mercer' },
    ],
    featured: false,
    trending: true,
    recommended: false,
  },
  {
    title: 'Midnight Raga',
    slug: 'midnight-raga',
    tagline: 'One final symphony to heal two worlds.',
    description:
      'An aging classical maestro mentors a fiercely independent pianist to stage an unforgettable midnight concert fusing timeless ragas with modern orchestral minimalism.',
    posterUrl: '/images/poster-raga.jpg',
    bannerUrl: '/images/poster-raga.jpg',
    trailerUrl: 'https://www.youtube.com/embed/7d_jQycdQGo',
    genres: ['Drama', 'Musical'],
    languages: ['Hindi'],
    formats: ['2D', 'Dolby Cinema'],
    durationMinutes: 132,
    releaseDate: new Date(Date.now() + 21 * 86400000),
    status: 'upcoming',
    ageRating: 'U',
    imdbRating: 8.7,
    userRatingAvg: 0,
    votesCount: 0,
    director: 'Meera Chatterjee',
    writers: ['Meera Chatterjee'],
    cast: [
      { name: 'Prakash Narayan', role: 'Pandit Raghav' },
      { name: 'Tara Joshi', role: 'Aditi Sen' },
    ],
    featured: false,
    trending: false,
    recommended: true,
  },
  {
    title: 'Hollow Lantern',
    slug: 'hollow-lantern',
    tagline: 'Never extinguish the gate light.',
    description:
      'Inheriting a fog-shrouded hillside estate, a skeptical restorer discovers that the single flickering lantern outside the iron gate is the only thing keeping the house’s previous guests inside.',
    posterUrl: '/images/poster-lantern.svg',
    bannerUrl: '/images/poster-lantern.svg',
    trailerUrl: 'https://www.youtube.com/embed/V6wWKNij_1M',
    genres: ['Horror', 'Mystery', 'Thriller'],
    languages: ['English', 'Hindi'],
    formats: ['2D', 'Dolby Cinema'],
    durationMinutes: 112,
    releaseDate: new Date(Date.now() + 28 * 86400000),
    status: 'upcoming',
    ageRating: 'A 18+',
    imdbRating: 7.8,
    userRatingAvg: 0,
    votesCount: 0,
    director: 'Eleanor Vance',
    writers: ['Eleanor Vance'],
    cast: [
      { name: 'Clara Sterling', role: 'Nora' },
      { name: 'Lucas Thorne', role: 'Arthur' },
    ],
    featured: false,
    trending: false,
    recommended: false,
  },
  {
    title: 'Solaris Nine',
    slug: 'solaris-nine',
    tagline: 'Humanity’s next dawn rises in gold.',
    description:
      'Aboard the ninth interstellar ark, a solitary navigator awakens early on an obsidian moon overlooking a ringed golden giant to discover why the colony ship altered course.',
    posterUrl: '/images/poster-solaris.svg',
    bannerUrl: '/images/poster-solaris.svg',
    trailerUrl: 'https://www.youtube.com/embed/zSWdZVtXT7E',
    genres: ['Sci-Fi', 'Adventure'],
    languages: ['English'],
    formats: ['IMAX', '3D'],
    durationMinutes: 155,
    releaseDate: new Date(Date.now() + 35 * 86400000),
    status: 'upcoming',
    ageRating: 'UA 13+',
    imdbRating: 8.9,
    userRatingAvg: 0,
    votesCount: 0,
    director: 'David Sterling',
    writers: ['David Sterling', 'Priya Menon'],
    cast: [
      { name: 'Aiden Shaw', role: 'Cmdr. Rowan' },
      { name: 'Nadia Kim', role: 'SORA (Voice)' },
    ],
    featured: false,
    trending: true,
    recommended: true,
  },
];

const THEATRES = [
  {
    name: 'IMovies Luxe IMAX • Lower Parel',
    city: 'Mumbai',
    address: 'Phoenix Palladium, Senapati Bapat Marg, Lower Parel',
    landmark: 'Level 4 East Wing',
    image: '/images/theatre-imax.svg',
    rating: 4.9,
    amenities: ['IMAX Laser', 'Dolby Atmos', 'Recliner Seats', 'Valet Parking', 'Gourmet Bar'],
    formats: ['IMAX', '3D', 'Dolby Cinema', '2D'],
    totalScreens: 3,
  },
  {
    name: 'CineAura Premier • Bandra',
    city: 'Mumbai',
    address: 'Linking Road Courtyard, Bandra West',
    landmark: 'Near Carter Promenade',
    image: '/images/theatre-lounge.svg',
    rating: 4.7,
    amenities: ['VIP Lounge', '4DX Motion', 'In-seat Dining', 'Parking'],
    formats: ['VIP Lounge', '4DX', '2D'],
    totalScreens: 2,
  },
  {
    name: 'IMovies Grand • Connaught Place',
    city: 'Delhi',
    address: 'Outer Circle Block B, Connaught Place',
    landmark: 'Gate 2 Metro Access',
    image: '/images/theatre-imax.svg',
    rating: 4.8,
    amenities: ['IMAX Laser', 'Dolby Atmos', 'Gourmet F&B', 'Metro Connected'],
    formats: ['IMAX', '2D', '3D'],
    totalScreens: 2,
  },
  {
    name: 'Lumière Gold • Indiranagar',
    city: 'Bengaluru',
    address: '100 Feet Road, HAL 2nd Stage, Indiranagar',
    landmark: 'Above Artisan Plaza',
    image: '/images/theatre-lounge.svg',
    rating: 4.8,
    amenities: ['Dolby Cinema', 'Leather Recliners', 'Artisan Coffee', 'Parking'],
    formats: ['Dolby Cinema', 'IMAX', '2D'],
    totalScreens: 2,
  },
  {
    name: 'Starlight Cinemas • Jubilee Hills',
    city: 'Hyderabad',
    address: 'Road No. 36, Jubilee Hills',
    landmark: 'Opposite Heritage Atrium',
    image: '/images/theatre-imax.svg',
    rating: 4.6,
    amenities: ['IMAX Laser', '4DX', 'Recliner Seats', 'Parking'],
    formats: ['IMAX', '4DX', '2D'],
    totalScreens: 2,
  },
  {
    name: 'Velvet Screen • Anna Nagar',
    city: 'Chennai',
    address: '2nd Avenue Plaza, Anna Nagar West',
    landmark: 'Near Tower Park',
    image: '/images/theatre-lounge.svg',
    rating: 4.7,
    amenities: ['Dolby Atmos', '3D Laser', 'VIP Pods', 'Gourmet F&B'],
    formats: ['3D', '2D', 'IMAX'],
    totalScreens: 2,
  },
];

const COUPONS = [
  {
    code: 'IMOVIES20',
    title: '20% Off Movie Magic',
    description: 'Enjoy 20% off tickets on any showtime. Max savings ₹250.',
    discountType: 'percent',
    discountValue: 20,
    maxDiscount: 250,
    minOrderAmount: 200,
    validUntil: new Date(Date.now() + 90 * 86400000),
    usageLimit: 1000,
  },
  {
    code: 'FIRST100',
    title: 'Flat ₹100 Off',
    description: 'Instant ₹100 off on bookings above ₹400 for new cinema lovers.',
    discountType: 'flat',
    discountValue: 100,
    maxDiscount: 100,
    minOrderAmount: 400,
    validUntil: new Date(Date.now() + 90 * 86400000),
    usageLimit: 500,
  },
  {
    code: 'VIP150',
    title: '₹150 Off VIP Recliners',
    description: 'Save ₹150 when booking premium & VIP seats above ₹700.',
    discountType: 'flat',
    discountValue: 150,
    maxDiscount: 150,
    minOrderAmount: 700,
    validUntil: new Date(Date.now() + 60 * 86400000),
    usageLimit: 300,
  },
];

const seed = async () => {
  await connectDB();
  console.log('Clearing existing IMovies collections...');
  await Promise.all([
    User.deleteMany(),
    Movie.deleteMany(),
    Theatre.deleteMany(),
    Screen.deleteMany(),
    Show.deleteMany(),
    Seat.deleteMany(),
    Booking.deleteMany(),
    Payment.deleteMany(),
    Review.deleteMany(),
    Coupon.deleteMany(),
  ]);

  // Users
  const admin = await User.create({
    name: 'IMovies Admin',
    email: 'admin@imovies.app',
    password: 'Admin@123',
    role: 'admin',
    phone: '+91 98200 11223',
    city: 'Mumbai',
    notifications: [
      { title: 'Admin Console Ready', message: 'Live occupancy and revenue dashboards are synced.', type: 'system' },
    ],
  });

  const demoUser = await User.create({
    name: 'Aarav Sharma',
    email: 'user@imovies.app',
    password: 'User@123',
    role: 'user',
    phone: '+91 98765 43210',
    city: 'Mumbai',
    notifications: [
      { title: 'Welcome to IMovies!', message: 'Use IMOVIES20 at checkout for 20% off your booking.', type: 'promo' },
    ],
  });

  // Movies
  const createdMovies = await Movie.insertMany(MOVIES);
  const nowShowingMovies = createdMovies.filter((m) => m.status === 'now_showing');

  // Add wishlist item for demo user
  demoUser.wishlist = [createdMovies[0]._id, createdMovies[2]._id];
  await demoUser.save();

  // Theatres & Screens
  const createdTheatres = await Theatre.insertMany(THEATRES);
  const screensByTheatre = {};
  for (const t of createdTheatres) {
    const s1 = await Screen.create({
      theatreId: t._id,
      name: 'Hall #1 • IMAX Laser',
      format: 'IMAX',
      soundSystem: 'Dolby Atmos 64-ch',
      rows: 10,
      cols: 14,
      vipRows: ['I', 'J'],
      premiumRows: ['F', 'G', 'H'],
      totalSeats: 140,
    });
    const s2 = await Screen.create({
      theatreId: t._id,
      name: 'Hall #2 • Dolby Lounge',
      format: 'Dolby Cinema',
      soundSystem: 'Dolby Atmos',
      rows: 8,
      cols: 12,
      vipRows: ['G', 'H'],
      premiumRows: ['E', 'F'],
      totalSeats: 96,
    });
    screensByTheatre[t._id.toString()] = [s1, s2];
  }

  // Shows across next 7 days
  const times = ['10:15 AM', '01:30 PM', '04:45 PM', '07:30 PM', '10:15 PM'];
  let firstShowForBooking = null;

  for (let d = 0; d < 7; d++) {
    const dateStr = getDateString(d);
    for (const theatre of createdTheatres) {
      const screens = screensByTheatre[theatre._id.toString()];
      // Schedule top 4 now-showing movies across theatres
      for (let mIdx = 0; mIdx < Math.min(4, nowShowingMovies.length); mIdx++) {
        const movie = nowShowingMovies[mIdx];
        const screen = screens[mIdx % screens.length];
        const showTimes = d === 0 || d === 1 ? times.slice(mIdx % 2, (mIdx % 2) + 3) : [times[1], times[3]];

        for (const time of showTimes) {
          const show = await Show.create({
            movieId: movie._id,
            theatreId: theatre._id,
            screenId: screen._id,
            city: theatre.city,
            date: dateStr,
            time,
            language: movie.languages[0] || 'English',
            format: screen.format,
            pricing: {
              standard: theatre.city === 'Mumbai' ? 260 : 220,
              premium: theatre.city === 'Mumbai' ? 390 : 340,
              vip: theatre.city === 'Mumbai' ? 620 : 540,
            },
            totalSeats: screen.rows * screen.cols,
          });
          await generateSeatsForShow(show, screen, d === 0 ? 0.22 : 0.12);
          if (!firstShowForBooking) firstShowForBooking = { show, movie, theatre, screen };
        }
      }
    }
  }

  // Coupons
  await Coupon.insertMany(COUPONS);

  // Sample Confirmed Bookings & Payments for rich User & Admin dashboards
  if (firstShowForBooking) {
    const { show, movie, theatre, screen } = firstShowForBooking;
    const seatIds = ['G6', 'G7'];
    const seats = await Seat.find({ showId: show._id, seatId: { $in: seatIds } });
    const subtotal = seats.reduce((sum, s) => sum + s.price, 0);
    const fee = Math.round(subtotal * 0.08);
    const total = subtotal + fee - 100;

    const sampleBooking = await Booking.create({
      bookingCode: 'IMV-DEMO1-A8F2',
      userId: demoUser._id,
      showId: show._id,
      movieId: movie._id,
      theatreId: theatre._id,
      screenName: screen.name,
      city: show.city,
      showDate: show.date,
      showTime: show.time,
      language: show.language,
      format: show.format,
      seats: seats.map((s) => ({ seatId: s.seatId, tier: s.tier, price: s.price })),
      subtotal,
      convenienceFee: fee,
      taxAmount: Math.round(fee * 0.05),
      discountAmount: 100,
      couponCode: 'FIRST100',
      totalAmount: total,
      status: 'confirmed',
      qrPayload: JSON.stringify({ code: 'IMV-DEMO1-A8F2', movie: movie.title, theatre: theatre.name, seats: seatIds }),
    });

    const samplePayment = await Payment.create({
      bookingId: sampleBooking._id,
      userId: demoUser._id,
      orderId: 'order_seed_001',
      gatewayPaymentId: 'pay_seed_001',
      signature: 'seed_verified',
      amount: total,
      method: 'upi',
      mode: 'simulated_test',
      status: 'paid',
    });

    sampleBooking.paymentId = samplePayment._id;
    await sampleBooking.save();

    await Seat.updateMany(
      { showId: show._id, seatId: { $in: seatIds } },
      { $set: { status: 'booked', bookingId: sampleBooking._id } }
    );
  }

  // Create a couple extra historical confirmed bookings for rich admin charts
  const allShows = await Show.find().populate('movieId theatreId screenId').limit(8);
  for (let i = 1; i < Math.min(5, allShows.length); i++) {
    const sh = allShows[i];
    const amount = 680 + i * 240;
    const b = await Booking.create({
      bookingCode: `IMV-SEED${i}-9X${i}B`,
      userId: demoUser._id,
      showId: sh._id,
      movieId: sh.movieId._id,
      theatreId: sh.theatreId._id,
      screenName: sh.screenId?.name || 'Hall #1',
      city: sh.city,
      showDate: sh.date,
      showTime: sh.time,
      language: sh.language,
      format: sh.format,
      seats: [
        { seatId: 'F4', tier: 'premium', price: Math.round(amount / 2) },
        { seatId: 'F5', tier: 'premium', price: Math.round(amount / 2) },
      ],
      subtotal: amount,
      convenienceFee: Math.round(amount * 0.08),
      taxAmount: 10,
      discountAmount: 0,
      totalAmount: Math.round(amount * 1.08),
      status: 'confirmed',
      qrPayload: JSON.stringify({ code: `IMV-SEED${i}-9X${i}B`, movie: sh.movieId.title }),
    });
    const p = await Payment.create({
      bookingId: b._id,
      userId: demoUser._id,
      orderId: `order_seed_00${i + 1}`,
      gatewayPaymentId: `pay_seed_00${i + 1}`,
      amount: b.totalAmount,
      method: i % 2 === 0 ? 'card' : 'upi',
      mode: 'simulated_test',
      status: 'paid',
    });
    b.paymentId = p._id;
    await b.save();
  }

  // Reviews
  await Review.insertMany([
    {
      movieId: createdMovies[0]._id,
      userId: demoUser._id,
      userName: demoUser.name,
      rating: 9,
      title: 'Mind-blowing cinematography!',
      comment: 'The IMAX sound design and rooftop sequence in Obsidian Protocol gave me chills. Easily the best thriller of the year.',
      verifiedBooking: true,
    },
    {
      movieId: createdMovies[1]._id,
      userId: admin._id,
      userName: 'Elena M.',
      rating: 8,
      title: 'Haunting and visually rich',
      comment: 'Crimson Echo is pure theatrical magic. The scarlet lighting and score stay with you long after the credits roll.',
      verifiedBooking: true,
    },
    {
      movieId: createdMovies[2]._id,
      userId: demoUser._id,
      userName: demoUser.name,
      rating: 9,
      title: 'A breathtaking big-screen spectacle',
      comment: 'Watch Celestial Drift in IMAX 3D if you can. The bioluminescent ocean arches look extraordinary.',
      verifiedBooking: true,
    },
  ]);

  console.log('\n✅ IMovies database seeded successfully!');
  console.log(`   Movies:   ${createdMovies.length}`);
  console.log(`   Theatres: ${createdTheatres.length}`);
  console.log(`   Coupons:  ${COUPONS.length}`);
  console.log('   Demo User:  user@imovies.app / User@123');
  console.log('   Demo Admin: admin@imovies.app / Admin@123\n');

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
