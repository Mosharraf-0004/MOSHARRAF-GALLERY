const { Artifact } = require('../models/Artifact');

const seedArtifacts = [
  {
    artifactId: 1,
    title: 'Apollo 11 Moon Landing',
    year: 1969,
    yearLabel: 'July 20, 1969',
    location: 'Sea of Tranquility, Moon',
    category: 'Science',
    imageUrl:
      'https://images.unsplash.com/photo-1541873676-a18131494184?auto=format&fit=crop&w=1000&q=80',
    description:
      'Neil Armstrong and Buzz Aldrin become the first humans to land on the Moon, July 20, 1969.',
    isFavorite: false,
  },
  {
    artifactId: 2,
    title: 'Fall of the Berlin Wall',
    year: 1989,
    yearLabel: 'November 9, 1989',
    location: 'Berlin, Germany',
    category: 'Politics',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/1/1c/West_and_East_Germans_at_the_Brandenburg_Gate_in_1989.jpg',
    description:
      'The demolition of the barrier dividing East and West Berlin in November 1989.',
    isFavorite: true,
  },
  {
    artifactId: 3,
    title: 'Wright Brothers First Flight',
    year: 1903,
    yearLabel: 'December 17, 1903',
    location: 'Kitty Hawk, North Carolina',
    category: 'Science',
    imageUrl:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTMkg4sZ4qyEcNcMsVIys3oZEUHNJes778okl9Rc92NyA&s=10',
    description:
      'Orville and Wilbur Wright achieve the first controlled, sustained powered aircraft flight in 1903.',
    isFavorite: false,
  },
  {
    artifactId: 4,
    title: 'Construction of the Great Pyramids',
    year: -2560,
    yearLabel: 'c. 2560 BCE',
    location: 'Giza, Egypt',
    category: 'Culture',
    imageUrl:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR0llZZ5I2kKwKYvqJUWjisou1YZeNX0hKwJY7uih6akQ&s=10',
    description:
      'Monumental stone masonry constructed as eternal resting places for Egyptian pharaohs.',
    isFavorite: false,
  },
  {
    artifactId: 5,
    title: 'Invention of the Printing Press',
    year: 1440,
    yearLabel: 'c. 1440',
    location: 'Mainz, Germany',
    category: 'Culture',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/f/f8/Printer_in_1568-ce.png',
    description:
      "Johannes Gutenberg's movable-type press revolutionizes communication across Europe around 1440.",
    isFavorite: false,
  },
  {
    artifactId: 6,
    title: 'Signing of the Declaration of Independence',
    year: 1776,
    yearLabel: 'July 4, 1776',
    location: 'Philadelphia, USA',
    category: 'Politics',
    imageUrl:
      'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1000&q=80',
    description:
      'Delegates approve the Declaration of Independence in Philadelphia on July 4, 1776.',
    isFavorite: false,
  },
  {
    artifactId: 7,
    title: 'Discovery of Penicillin',
    year: 1928,
    yearLabel: 'September 1928',
    location: 'London, United Kingdom',
    category: 'Science',
    imageUrl:
      'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&w=1000&q=80',
    description:
      'Alexander Fleming isolates the mold that led to modern antibiotic medicine in 1928.',
    isFavorite: true,
  },
  {
    artifactId: 8,
    title: 'First Modern Olympic Games',
    year: 1896,
    yearLabel: 'April 6, 1896',
    location: 'Athens, Greece',
    category: 'Culture',
    imageUrl:
      'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1000&q=80',
    description:
      'Athletes assemble in Athens, Greece, in 1896 for the revival of the ancient games.',
    isFavorite: false,
  },
  {
    artifactId: 9,
    title: 'Caliphate of Abu Bakr al-Siddiq (First Rashidun Caliph)',
    year: 632,
    yearLabel: '632–634 CE',
    location: 'Medina, Arabian Peninsula',
    category: 'Islamic History',
    imageUrl:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Al-Masjid_an_Nabawi.jpg?width=1000',
    description:
      'Chosen at Saqifah in 632 CE as the first Rashidun Caliph, Abu Bakr al-Siddiq unified the Arabian Peninsula and initiated the compilation of the Quranic manuscript.',
    isFavorite: false,
  },
  {
    artifactId: 10,
    title: 'Caliphate of Umar ibn al-Khattab & Civic Institutions',
    year: 634,
    yearLabel: '634–644 CE',
    location: 'Medina, Levant & Egypt',
    category: 'Islamic History',
    imageUrl:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Mosque_of_Amr_ibn_al-As.jpg?width=1000',
    description:
      'The second Rashidun Caliph, Umar ibn al-Khattab, established the Hijri calendar, public treasury (Bayt al-Mal), judiciary, and garrison cities such as Fustat and Basra.',
    isFavorite: false,
  },
  {
    artifactId: 11,
    title: 'Standardization of the Quran under Caliph Uthman',
    year: 650,
    yearLabel: '644–656 CE',
    location: 'Medina, Arabian Peninsula',
    category: 'Islamic History',
    imageUrl:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Birmingham_Quran_manuscript.jpg?width=1000',
    description:
      'The third Rashidun Caliph, Uthman ibn Affan, commissioned the official standardized Mushaf codex of the Quran and dispatched copies across the expanding Caliphate.',
    isFavorite: false,
  },
  {
    artifactId: 12,
    title: 'Caliphate of Ali ibn Abi Talib & Governance in Kufa',
    year: 656,
    yearLabel: '656–661 CE',
    location: 'Kufa, Iraq',
    category: 'Islamic History',
    imageUrl:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Grand_mosque_of_Kufa.jpg?width=1000',
    description:
      'The fourth Rashidun Caliph, Ali ibn Abi Talib, moved the capital to Kufa and championed egalitarian justice, civic accountability, and scholarly governance.',
    isFavorite: false,
  },
  {
    artifactId: 13,
    title: 'Indus Valley Civilization at Mohenjo-daro',
    year: -2500,
    yearLabel: 'c. 2500 BCE',
    location: 'Indus Valley',
    category: 'Indian History',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/2/2b/Mohenjo-daro.jpg',
    description:
      'One of the earliest urban civilizations in human history, renowned for grid-planned streets, covered brick drainage, standardized weights, and the Great Bath.',
    isFavorite: false,
  },
  {
    artifactId: 14,
    title: "Mauryan Empire & Emperor Ashoka's Great Stupa",
    year: -250,
    yearLabel: 'c. 250 BCE',
    location: 'Sanchi, Madhya Pradesh, India',
    category: 'Indian History',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/5/55/Great_stupa_of_Sanchi.jpg',
    description:
      'Emperor Ashoka unified much of the Indian subcontinent under the Mauryan Empire and inscribed edicts of dharma, tolerance, and public welfare across India.',
    isFavorite: false,
  },
  {
    artifactId: 15,
    title: 'Qutub Minar & the Delhi Sultanate Era',
    year: 1199,
    yearLabel: '1199–1220 CE',
    location: 'Delhi, India',
    category: 'Indian History',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/3/35/Qutub_minar_of_delhi.jpg',
    description:
      'Constructed at the dawn of the Delhi Sultanate under Qutb-ud-din Aibak and Iltutmish, the towering red-sandstone minaret showcases Indo-Islamic architectural craft.',
    isFavorite: false,
  },
  {
    artifactId: 16,
    title: 'Construction of the Taj Mahal',
    year: 1632,
    yearLabel: '1632–1653 CE',
    location: 'Agra, India',
    category: 'Indian History',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/b/bd/Taj_Mahal%2C_Agra%2C_India_edit3.jpg',
    description:
      'Commissioned by Mughal Emperor Shah Jahan along the Yamuna River, the ivory-white marble mausoleum stands as a masterpiece of Mughal architecture.',
    isFavorite: false,
  },
  {
    artifactId: 17,
    title: "Yellowstone: World's First National Park",
    year: 1872,
    yearLabel: 'March 1, 1872',
    location: 'Wyoming, USA',
    category: 'Nature',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/d/dc/Grand_canyon_of_Yellowstone_and_Yellowstone_fall.jpg',
    description:
      'Protected in 1872 as the first national park on Earth, preserving dramatic geothermal basins, canyons, waterfalls, and wildlife habitats.',
    isFavorite: false,
  },
  {
    artifactId: 18,
    title: 'Valley of Flowers National Park',
    year: 1982,
    yearLabel: 'Established 1982',
    location: 'Uttarakhand, India',
    category: 'Nature',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/5/50/Valley_of_flowers_national_park%2C_Uttarakhand%2C_India_03_%28edit%29.jpg',
    description:
      'High in the Western Himalayas, this UNESCO World Heritage alpine valley bursts into seasonal bloom with hundreds of endemic wildflower species.',
    isFavorite: false,
  },
  {
    artifactId: 19,
    title: 'Great Barrier Reef Marine Park',
    year: 1975,
    yearLabel: 'Protected 1975',
    location: 'Queensland, Australia',
    category: 'Nature',
    imageUrl:
      'https://images.unsplash.com/photo-1633319377690-fa954d0fb59c?auto=format&fit=crop&w=1000&q=80',
    description:
      'Spanning over 2,300 kilometers of coral ecosystems, the world’s largest living structure became a protected marine sanctuary in 1975.',
    isFavorite: false,
  },
];

async function ensureSeededArtifacts() {
  const existingCount = await Artifact.countDocuments();
  if (existingCount === 0) {
    await Artifact.insertMany(seedArtifacts);
    console.log(`Seeded ${seedArtifacts.length} historical artifacts into MongoDB.`);
  }
}

module.exports = { seedArtifacts, ensureSeededArtifacts };
