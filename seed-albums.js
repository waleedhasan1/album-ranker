const { sql } = require('@vercel/postgres');

const ALBUMS_TO_ADD = [
  // User's artist preferences
  ["Justin Bieber", "Purpose", "2015"],
  ["Justin Bieber", "Justice", "2021"],
  ["Justin Bieber", "My World 2.0", "2010"],
  ["Tyler, The Creator", "Flower Boy", "2017"],
  ["Tyler, The Creator", "Call Me If You Get Lost", "2021"],
  ["Tyler, The Creator", "CHROMAKOPIA", "2024"],
  ["The Marías", "Cinema", "2021"],
  ["The Marías", "Submarine", "2024"],
  ["Clairo", "Immunity", "2019"],
  ["Clairo", "Sling", "2021"],
  ["Clairo", "Charm", "2024"],
  ["Dijon", "Absolutely", "2021"],
  ["Bad Bunny", "YHLQMDLG", "2020"],
  ["Bad Bunny", "El Último Tour Del Mundo", "2020"],
  ["Bad Bunny", "X 100PRE", "2018"],
  ["Billie Eilish", "WHEN WE ALL FALL ASLEEP, WHERE DO WE GO?", "2019"],
  ["Billie Eilish", "Happier Than Ever", "2021"],
  ["Billie Eilish", "HIT ME HARD AND SOFT", "2024"],

  // Pitchfork 100 Best Albums of the 2020s
  ["Fiona Apple", "Fetch the Bolt Cutters", "2020"],
  ["Playboi Carti", "Whole Lotta Red", "2020"],
  ["Cindy Lee", "Diamond Jubilee", "2024"],
  ["Beyoncé", "RENAISSANCE", "2022"],
  ["Veeze", "Ganger", "2024"],
  ["Charli XCX", "Brat", "2024"],
  ["Rosalía", "Motomami", "2022"],
  ["Chuquimamani-Condori", "DJ E", "2023"],
  ["Waxahatchee", "Saint Cloud", "2020"],
  ["Big Thief", "Dragon New Warm Mountain I Believe in You", "2022"],
  ["Caroline Polachek", "Desire, I Want to Turn Into You", "2023"],
  ["ML Buch", "Suntub", "2023"],
  ["Billy Woods & Kenny Segal", "Maps", "2023"],
  ["Alvvays", "Blue Rev", "2022"],
  ["Lana Del Rey", "Did You Know That There's a Tunnel Under Ocean Blvd", "2023"],
  ["FKA twigs", "Magdalene", "2019"],
  ["Floating Points", "Promises", "2021"],
  ["Cash Cobain & Chow Lee", "2 Slizzy 2 Sexy", "2023"],
  ["Amaarae", "Fountain Baby", "2023"],
  ["Nourished by Time", "Erotic Probiotic", "2023"],
  ["Jazmine Sullivan", "Heaux Tales", "2021"],
  ["Sexyy Red", "Hood Hottest Princess", "2023"],
  ["Alex G", "God Save the Animals", "2022"],
  ["Low", "Hey What", "2021"],
  ["Jessie Ware", "What's Your Pleasure?", "2020"],
  ["Asake", "Mr. Money with the Vibe", "2022"],
  ["Kendrick Lamar", "Mr. Morale & the Big Steppers", "2022"],
  ["Turnstile", "Glow On", "2021"],
  ["L'Rain", "Fatigue", "2021"],
  ["Jessica Pratt", "Here in the Pitch", "2024"],
  ["Wednesday", "Rat Saw God", "2023"],
  ["Jane Remover", "Frailty", "2023"],
  ["Jockstrap", "I Love You Jennifer B", "2022"],
  ["Fever Ray", "Radical Romantics", "2023"],
  ["Kelela", "Raven", "2023"],
  ["454", "Fast Trax 3", "2023"],
  ["Faye Webster", "I Know I'm Funny haha", "2021"],
  ["Anohni and the Johnsons", "My Back Was a Bridge for You to Cross", "2023"],
  ["Mitski", "Laurel Hell", "2022"],
  ["Arooj Aftab", "Vulture Prince", "2021"],
  ["Yves Tumor", "Heaven to a Tortured Mind", "2020"],
  ["Mdou Moctar", "Afrique Victime", "2021"],
  ["Phoebe Bridgers", "Punisher", "2020"],
  ["Sudan Archives", "Natural Brown Prom Queen", "2022"],
  ["Sofia Kourtesis", "Madres", "2023"],
  ["100 gecs", "10,000 gecs", "2023"],
  ["Dry Cleaning", "New Long Leg", "2021"],
  ["The Weeknd", "Dawn FM", "2022"],
  ["Dua Lipa", "Future Nostalgia", "2020"],
  ["MJ Lenderman", "Manning Fireworks", "2024"],
  ["Nilüfer Yanya", "Painless", "2022"],
  ["Björk", "Fossora", "2022"],
  ["Yasmin Williams", "Urban Driftwood", "2021"],
  ["Mach-Hommy", "Pray for Haiti", "2021"],
  ["Taylor Swift", "Folklore", "2020"],
  ["Yaeji", "With a Hammer", "2023"],
  ["Soul Glo", "Diaspora Problems", "2022"],
  ["The 1975", "Being Funny in a Foreign Language", "2022"],
  ["Yaya Bey", "Remember Your North Star", "2022"],
  ["Helado Negro", "Phasor", "2024"],
  ["The Smile", "A Light for Attracting Attention", "2022"],
  ["Yeule", "Glitch Princess", "2022"],
  ["Lil Uzi Vert", "Eternal Atake", "2020"],
  ["HAIM", "Women in Music Pt. III", "2020"],
  ["Destroyer", "Have We Met", "2020"],
  ["Hurray for the Riff Raff", "The Past Is Still Alive", "2024"],
  ["Ken Carson", "A Great Chaos", "2024"],
  ["Mannequin Pussy", "I Got Heaven", "2024"],
  ["Nala Sinephro", "Space 1.8", "2022"],
  ["Mk.gee", "Two Star & the Dream Police", "2024"],
  ["Daphni", "Cherry", "2024"],
  ["Noname", "Sundial", "2023"],
  ["Vampire Weekend", "Only God Was Above Us", "2024"],
];

async function searchItunes(artist, album) {
  const query = encodeURIComponent(`${artist} ${album}`);
  try {
    const res = await fetch(`https://itunes.apple.com/search?term=${query}&entity=album&limit=5`);
    const data = await res.json();
    if (data.results && data.results.length > 0) {
      // Try to find best match
      const match = data.results.find(r =>
        r.artistName.toLowerCase().includes(artist.toLowerCase().split(' ')[0]) ||
        r.collectionName.toLowerCase().includes(album.toLowerCase().substring(0, 10))
      ) || data.results[0];
      return match.artworkUrl100.replace('100x100', '600x600');
    }
  } catch (e) {
    console.error(`  iTunes search failed for ${artist} - ${album}:`, e.message);
  }
  return '';
}

// Known artwork URLs from our previous lookups
const KNOWN_URLS = {
  "Justin Bieber|Purpose": "https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/81/a4/dc/81a4dc50-8d7e-6ae5-71d3-f83393348248/15UMGIM59807.rgb.jpg/600x600bb.jpg",
  "Justin Bieber|Justice": "https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/e1/14/39/e114391c-278e-d819-9afa-21bf4de4308d/21UMGIM20643.rgb.jpg/600x600bb.jpg",
  "Justin Bieber|My World 2.0": "https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/b9/0a/b4/b90ab45a-07b1-0bcc-331c-c496a21d07e4/10UMGIM01134.rgb.jpg/600x600bb.jpg",
  "Tyler, The Creator|Flower Boy": "https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/fd/fd/8c/fdfd8c26-b8f9-4768-41d3-b24773250c65/886446605814.jpg/600x600bb.jpg",
  "Tyler, The Creator|Call Me If You Get Lost": "https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/65/47/0a/65470a4c-a70f-4a0b-f77b-3edb39e9097a/886449377039.jpg/600x600bb.jpg",
  "Tyler, The Creator|CHROMAKOPIA": "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/7d/bd/e9/7dbde97e-b97d-8cc3-0203-218b687408a9/196872555059.jpg/600x600bb.jpg",
  "The Marías|Cinema": "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/0b/67/3f/0b673fd4-5e49-fccd-6193-3076bef03f53/075679792389.jpg/600x600bb.jpg",
  "The Marías|Submarine": "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/0b/4d/b6/0b4db6bd-2d40-55a5-1714-67f5c816294d/075679659644.jpg/600x600bb.jpg",
  "Clairo|Immunity": "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/24/54/44/2454447e-c855-e8e9-4f5c-6d791667556f/00829299184631_Cover.jpg/600x600bb.jpg",
  "Clairo|Sling": "https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/77/62/4a/77624a46-f824-57bd-2cfa-f2808761724e/21UMGIM42676.rgb.jpg/600x600bb.jpg",
  "Clairo|Charm": "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/f7/8c/19/f78c1951-ced5-fea6-251b-50914d96fd62/00196922948305_Cover.jpg/600x600bb.jpg",
  "Dijon|Absolutely": "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/f3/c8/3e/f3c83e4f-8b8a-0038-ceca-094b969b67ab/093624878216.jpg/600x600bb.jpg",
  "Bad Bunny|YHLQMDLG": "https://is1-ssl.mzstatic.com/image/thumb/Music114/v4/8c/0f/81/8c0f81f2-9f10-5e3d-b9de-5961a73e8e52/195081078724.jpg/600x600bb.jpg",
  "Bad Bunny|El Último Tour Del Mundo": "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/64/70/1c/64701cff-71ed-912f-ce62-71d409f5e6ad/195497640560.jpg/600x600bb.jpg",
  "Bad Bunny|X 100PRE": "https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/cf/3a/db/cf3adbe6-8ea1-f60f-60fd-713eefda3962/193483317984.jpg/600x600bb.jpg",
  "Billie Eilish|WHEN WE ALL FALL ASLEEP, WHERE DO WE GO?": "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/1a/37/d1/1a37d1b1-8508-54f2-f541-bf4e437dda76/19UMGIM05028.rgb.jpg/600x600bb.jpg",
  "Billie Eilish|Happier Than Ever": "https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/02/b7/6d/02b76dd3-4006-bc65-9f33-33b70a95222a/21UMGIM36684.rgb.jpg/600x600bb.jpg",
  "Billie Eilish|HIT ME HARD AND SOFT": "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/92/9f/69/929f69f1-9977-3a44-d674-11f70c852d1b/24UMGIM36186.rgb.jpg/600x600bb.jpg",
};

async function main() {
  // Get existing albums to avoid duplicates
  const { rows: existing } = await sql`SELECT title, artist FROM albums`;
  const existingSet = new Set(existing.map(r => `${r.artist}|${r.title}`.toLowerCase()));

  let added = 0;
  let skipped = 0;

  for (const [artist, title, year] of ALBUMS_TO_ADD) {
    const key = `${artist}|${title}`.toLowerCase();
    if (existingSet.has(key)) {
      console.log(`  SKIP (exists): ${artist} - ${title}`);
      skipped++;
      continue;
    }

    // Check known URLs first, then search iTunes
    const knownKey = `${artist}|${title}`;
    let coverUrl = KNOWN_URLS[knownKey];
    if (!coverUrl) {
      coverUrl = await searchItunes(artist, title);
      // Rate limit
      await new Promise(r => setTimeout(r, 200));
    }

    try {
      await sql`
        INSERT INTO albums (title, artist, year, cover_url, elo_rating)
        VALUES (${title}, ${artist}, ${year}, ${coverUrl}, 1200)
      `;
      console.log(`  ADDED: ${artist} - ${title} ${coverUrl ? '(with cover)' : '(no cover)'}`);
      added++;
    } catch (e) {
      console.error(`  ERROR: ${artist} - ${title}: ${e.message}`);
    }
  }

  console.log(`\nDone! Added: ${added}, Skipped: ${skipped}`);
}

main().catch(console.error);
