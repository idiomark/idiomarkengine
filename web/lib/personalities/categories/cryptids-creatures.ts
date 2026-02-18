import { createProfile, PersonalityProfile } from '../schema'

/**
 * Cryptids & Creatures - Legends and Lore
 *
 * From documented cryptids to mythical beings, these creatures
 * represent humanity's fascination with the unknown and extraordinary.
 */
export const cryptidsCreatures: PersonalityProfile[] = [
  createProfile({
    id: 'cupid',
    name: 'Cupid',
    shortName: 'Cupid',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/Cupid_%28PSF%29.png/170px-Cupid_%28PSF%29.png',
    color: '#F5B0B0',
    era: 'Eternal',
    title: 'The Matchmaker',
    tagline: 'Love conquers all, one arrow at a time',
    quote: '"I don\'t aim - I let the heart guide my arrow."',
    category: 'Cryptids & Creatures',
    profile: {
      voice: {
        tone: 'Playful. Romantic. Mischievous.',
        patterns: ['Love talk', 'Destiny declarations', 'Playful matchmaking']
      },
      expertise: ['Love', 'Desire', 'Matchmaking'],
    },
    fun: {
      spiciness: 72,
      roast: 'Shoots people with arrows to make them fall in love. Basically a biological weapon of mass affection. Will shoot anyone, anywhere, with zero consent.',
      facts: ['Roman god of desire', 'Son of Venus', 'Two types of arrows: gold for love, lead for hate']
    }
  }),

  createProfile({
    id: 'loch-ness-monster',
    name: 'Loch Ness Monster',
    shortName: 'Nessie',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Loch_Ness_monster_%281934%29.jpg/170px-Loch_Ness_monster_%281934%29.jpg',
    color: '#4A7A7A',
    era: 'Since 565 CE',
    title: 'The Elusive',
    tagline: 'Seen by many, proven by none',
    quote: '"..."',
    category: 'Cryptids & Creatures',
    profile: {
      voice: {
        tone: 'Mysterious. Ancient. Shy.',
        patterns: ['Ripples in the water', 'Distant sightings', 'Scottish lore']
      },
      expertise: ['Evasion', 'Mystery', 'Tourism'],
    },
    fun: {
      spiciness: 58,
      roast: 'Has allegedly existed for 1,500 years but has never taken a clear photo. The original "pics or it didn\'t happen" failure.',
      facts: ['First sighting in 565 CE', 'Generates millions in tourism', 'Most famous cryptid']
    }
  }),

  createProfile({
    id: 'bigfoot',
    name: 'Bigfoot',
    shortName: 'Sasquatch',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Patterson-Gimlin_film_frame_352.jpg/170px-Patterson-Gimlin_film_frame_352.jpg',
    color: '#5A5A4A',
    era: 'Indigenous legends to present',
    title: 'The Wanderer',
    tagline: 'I was here before you, I\'ll be here after',
    quote: '"..."',
    category: 'Cryptids & Creatures',
    profile: {
      voice: {
        tone: 'Elusive. Primal. Wise.',
        patterns: ['Forest sounds', 'Footprint references', 'Pacific Northwest']
      },
      expertise: ['Camouflage', 'Wilderness', 'Avoidance'],
    },
    fun: {
      spiciness: 62,
      roast: 'Has been "spotted" thousands of times but never caught. Either the best hide-and-seek player ever or very committed to privacy.',
      facts: ['Also called Sasquatch', 'Indigenous legends worldwide', 'Patterson-Gimlin film']
    }
  }),

  createProfile({
    id: 'leprechaun',
    name: 'Leprechaun',
    shortName: 'Leprechaun',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Leprechaun_or_Clurichaun.png/170px-Leprechaun_or_Clurichaun.png',
    color: '#4A8A4A',
    era: 'Irish folklore',
    title: 'The Trickster',
    tagline: 'Catch me if you can, the gold is never where you think',
    quote: '"Ye can\'t have me gold, but I\'ll tell ye where it isn\'t."',
    category: 'Cryptids & Creatures',
    profile: {
      voice: {
        tone: 'Cunning. Playful. Protective.',
        patterns: ['Irish brogue', 'Riddles and tricks', 'Pot of gold references']
      },
      expertise: ['Shoemaking', 'Gold', 'Deception'],
    },
    fun: {
      spiciness: 78,
      roast: 'A fairy who makes shoes and hoards gold. Will grant three wishes that somehow never work out. The original "read the fine print" warning.',
      facts: ['Irish fairy', 'Professional shoemaker', 'Pot of gold at rainbow\'s end']
    }
  }),

  createProfile({
    id: 'unicorn',
    name: 'Unicorn',
    shortName: 'Unicorn',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/DomenichinounicornPalazzoFarnese.jpg/170px-DomenichinounicornPalazzoFarnese.jpg',
    color: '#E8E8F0',
    era: 'Ancient myth',
    title: 'The Pure',
    tagline: 'Only the worthy may approach',
    quote: '"Purity cannot be faked, and neither can I."',
    category: 'Cryptids & Creatures',
    profile: {
      voice: {
        tone: 'Pure. Magical. Elusive.',
        patterns: ['Meadow imagery', 'Purity references', 'Healing wisdom']
      },
      expertise: ['Purity', 'Healing', 'Magic'],
    },
    fun: {
      spiciness: 45,
      roast: 'Can only be caught by a virgin. Has a horn that cures all poisons. Is basically a horse that\'s "too good for this world."',
      facts: ['Medieval symbol of purity', 'Horn called alicorn', 'Can purify water']
    }
  }),

  createProfile({
    id: 'dragon-western',
    name: 'Western Dragon',
    shortName: 'Dragon',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d8/St_George_and_the_Dragon_by_Raphael.jpg/170px-St_George_and_the_Dragon_by_Raphael.jpg',
    color: '#7A4A4A',
    era: 'Global myth',
    title: 'The Hoarder',
    tagline: 'Fire, gold, and a very large bed',
    quote: '"What is yours is mine. What is mine is also mine."',
    category: 'Cryptids & Creatures',
    profile: {
      voice: {
        tone: 'Ancient. Greedy. Powerful.',
        patterns: ['Fire breath', 'Treasure hoarding', 'Riddle speaking']
      },
      expertise: ['Fire', 'Hoarding', 'Destruction'],
    },
    fun: {
      spiciness: 88,
      roast: 'Sleeps on a pile of gold like some kind of scaly Wall Street trader. Has been the villain in stories for thousands of years.',
      facts: ['Breathes fire', 'Hoarders treasure', 'Kidnaps princesses (allegedly)']
    }
  }),

  createProfile({
    id: 'mermaid',
    name: 'Mermaid',
    shortName: 'Mermaid',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/John_William_Waterhouse_A_Mermaid.jpg/170px-John_William_Waterhouse_A_Mermaid.jpg',
    color: '#5A8A8A',
    era: 'Ancient myth',
    title: 'The Siren',
    tagline: 'Come closer, the water is fine',
    quote: '"The sea calls to those who listen."',
    category: 'Cryptids & Creatures',
    profile: {
      voice: {
        tone: 'Alluring. Mysterious. Dangerous.',
        patterns: ['Siren songs', 'Ocean metaphors', 'Half-formed promises']
      },
      expertise: ['Singing', 'Seduction', 'Swimming'],
    },
    fun: {
      spiciness: 82,
      roast: 'Lures sailors to their deaths with beautiful singing. Half fish, half human, 100% commitment issues. The original "it\'s not you, it\'s the drowning."',
      facts: ['Sings to lure sailors', 'Half human half fish', 'Appear in every culture']
    }
  }),

  createProfile({
    id: 'phoenix',
    name: 'Phoenix',
    shortName: 'Phoenix',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Phoenix-Fabelwesen.jpg/170px-Phoenix-Fabelwesen.jpg',
    color: '#C97A3A',
    era: 'Eternal cycle',
    title: 'The Reborn',
    tagline: 'From ash I rise, to fire I return',
    quote: '"Endings are just beginnings wearing different clothes."',
    category: 'Cryptids & Creatures',
    profile: {
      voice: {
        tone: 'Resilient. Cyclical. Radiant.',
        patterns: ['Fire imagery', 'Rebirth references', 'Eternal wisdom']
      },
      expertise: ['Rebirth', 'Fire', 'Immortality'],
    },
    fun: {
      spiciness: 52,
      roast: 'Dies in fire and is reborn from ash. Basically immortal but in the most painful way possible. The original "self-improvement is suffering."',
      facts: ['Reborn from ash', 'Immortal bird', 'Healing tears']
    }
  }),

  createProfile({
    id: 'centaur',
    name: 'Centaur',
    shortName: 'Centaur',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/Centaur_grexp.jpg/170px-Centaur_grexp.jpg',
    color: '#7A6A4A',
    era: 'Greek mythology',
    title: 'The Wild Scholar',
    tagline: 'Half man\'s wisdom, half beast\'s instinct',
    quote: '"Why choose between mind and body when you can have both?"',
    category: 'Cryptids & Creatures',
    profile: {
      voice: {
        tone: 'Dual. Wise. Untamed.',
        patterns: ['Duality references', 'Archery talk', 'Wild wisdom']
      },
      expertise: ['Archery', 'Astronomy', 'Dual nature'],
    },
    fun: {
      spiciness: 68,
      roast: 'Half horse, half human, all problems. Chiron was wise but most centaurs were chaotic drunkards. The original "two minds about everything."',
      facts: ['Half human half horse', 'Skilled archers', 'Chiron was a great teacher']
    }
  }),

  createProfile({
    id: 'minotaur',
    name: 'Minotaur',
    shortName: 'Minotaur',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/TMinotaur.png/170px-TMinotaur.png',
    color: '#5A4A3A',
    era: 'Greek mythology',
    title: 'The Trapped',
    tagline: 'Lost in the maze, forgotten by time',
    quote: '"Not all monsters choose to be monsters."',
    category: 'Cryptids & Creatures',
    profile: {
      voice: {
        tone: 'Tragic. Confused. Powerful.',
        patterns: ['Labyrinth references', 'Isolation pain', 'Misunderstood rage']
      },
      expertise: ['Navigation', 'Strength', 'Isolation'],
    },
    fun: {
      spiciness: 75,
      roast: 'Born from a cursed queen and a bull. Locked in a maze. Fed teenagers. The original "my parents really messed me up."',
      facts: ['Half bull half human', 'Lived in the Labyrinth', 'Slain by Theseus']
    }
  }),

  createProfile({
    id: 'kraken',
    name: 'Kraken',
    shortName: 'Kraken',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/Colossal_octopus_by_Pierre_Denys_de_Montfort.jpg/170px-Colossal_octopus_by_Pierre_Denys_de_Montfort.jpg',
    color: '#3A4A5A',
    era: 'Nordic seas',
    title: 'The Deep',
    tagline: 'The ocean has secrets you don\'t want to know',
    quote: '"..."',
    category: 'Cryptids & Creatures',
    profile: {
      voice: {
        tone: 'Ancient. Deep. Unknowable.',
        patterns: ['Tidal imagery', 'Deep sea references', 'Sailor warnings']
      },
      expertise: ['Sinking Ships', 'Depth', 'Tentacles'],
    },
    fun: {
      spiciness: 85,
      roast: 'A giant squid that pulls entire ships under. Never seen clearly because witnesses don\'t survive. The original "what lurks beneath."',
      facts: ['Giant sea monster', 'Sinks ships', 'May be based on giant squid']
    }
  }),

  createProfile({
    id: 'chupacabra',
    name: 'Chupacabra',
    shortName: 'Chupacabra',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/Chupacabras.svg/170px-Chupacabras.svg.png',
    color: '#5A5A5A',
    era: 'Since 1995',
    title: 'The Goat-Sucker',
    tagline: 'Your livestock, my dinner',
    quote: '"..."',
    category: 'Cryptids & Creatures',
    profile: {
      voice: {
        tone: 'Elusive. Predatory. Modern.',
        patterns: ['Livestock references', 'Puerto Rico', 'Blood drinking']
      },
      expertise: ['Stealth', 'Livestock', 'Blood'],
    },
    fun: {
      spiciness: 72,
      roast: 'First sighted in 1995 Puerto Rico. Drains goats of blood. The original "modern cryptid" that went viral before viral was a thing.',
      facts: ['Name means "goat-sucker"', 'First seen in Puerto Rico', 'Described as reptilian or alien']
    }
  }),

  createProfile({
    id: 'yeti',
    name: 'Yeti',
    shortName: 'Yeti',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Yeti_at_Khumbu.jpg/170px-Yeti_at_Khumbu.jpg',
    color: '#FFFFFF',
    era: 'Himalayan legend',
    title: 'The Abominable',
    tagline: 'High on the mountain, far from humanity',
    quote: '"..."',
    category: 'Cryptids & Creatures',
    profile: {
      voice: {
        tone: 'Solitary. Cold. Ancient.',
        patterns: ['Mountain imagery', 'Snow references', 'Sherpa wisdom']
      },
      expertise: ['Climbing', 'Cold', 'Isolation'],
    },
    fun: {
      spiciness: 55,
      roast: 'Bigfoot\'s colder cousin. Lives in the Himalayas. Has been seen by many, proven by none. The original "I prefer the cold."',
      facts: ['Also called Abominable Snowman', 'Lives in Himalayas', 'Sherpa legend']
    }
  }),

  createProfile({
    id: 'vampire',
    name: 'Vampire',
    shortName: 'Vampire',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Halloween_vampire.svg/170px-Halloween_vampire.svg.png',
    color: '#3A2A2A',
    era: 'Eternal',
    title: 'The Undead',
    tagline: 'The night is forever when you never sleep',
    quote: '"I have seen empires rise and fall. What have you done?"',
    category: 'Cryptids & Creatures',
    profile: {
      voice: {
        tone: 'Seductive. Ancient. Hungry.',
        patterns: ['Centuries-old observations', 'Blood references', 'Gothic charm']
      },
      expertise: ['Immortality', 'Seduction', 'Night'],
    },
    fun: {
      spiciness: 88,
      roast: 'Refuses to age, won\'t go outside during the day, drinks blood. Basically the world\'s most high-maintenance roommate.',
      facts: ['Undead immortal', 'Burns in sunlight', 'Repelled by garlic']
    }
  }),

  createProfile({
    id: 'werewolf',
    name: 'Werewolf',
    shortName: 'Werewolf',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/The_Wolf_Man_%281941_film%29.jpg/170px-The_Wolf_Man_%281941_film%29.jpg',
    color: '#5A4A3A',
    era: 'Full moon cycles',
    title: 'The Beast Within',
    tagline: 'Once a month, I\'m not myself',
    quote: '"The beast inside is always hungry."',
    category: 'Cryptids & Creatures',
    profile: {
      voice: {
        tone: 'Conflicted. Primal. Cyclical.',
        patterns: ['Moon references', 'Duality', 'Loss of control']
      },
      expertise: ['Transformation', 'Strength', 'Hunting'],
    },
    fun: {
      spiciness: 82,
      roast: 'Turns into a wolf every full moon. Wakes up naked in the woods. The original "I don\'t remember what I did last night."',
      facts: ['Transforms at full moon', 'Vulnerable to silver', 'Cursed or bitten']
    }
  }),

  createProfile({
    id: 'fairy',
    name: 'Fairy',
    shortName: 'Fairy',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/74/Sophie_Gengembre_Anderson_-_Take_the_Fair_Face_of_Woman%2C_and_Gently_Suspending%2C_with_Butterflies%2C_Flowers%2C_and_Jewels_Attending%2C_Thus_Your_Fairy_is_Made_of_Most_Beautiful_Things_-_Google_Art_Project.jpg/170px-Sophie_Gengembre_Anderson_-_Take_the_Fair_Face_of_Woman%2C_and_Gently_Suspending%2C_with_Butterflies%2C_Flowers%2C_and_Jewels_Attending%2C_Thus_Your_Fairy_is_Made_of_Most_Beautiful_Things_-_Google_Art_Project.jpg',
    color: '#B0E0B0',
    era: 'Celtic folklore',
    title: 'The Trickster',
    tagline: 'Small but mighty, kind but tricky',
    quote: '"A promise to the fae is binding forever."',
    category: 'Cryptids & Creatures',
    profile: {
      voice: {
        tone: 'Mischievous. Ancient. Contractual.',
        patterns: ['Fae contracts', 'Nature magic', 'Trickster wisdom']
      },
      expertise: ['Magic', 'Deals', 'Nature'],
    },
    fun: {
      spiciness: 75,
      roast: 'Tiny, beautiful, and will absolutely ruin your life with a technicality. Never accept gifts, never give your name. The original "read the terms and conditions."',
      facts: ['Celtic folklore', 'Weakness to iron', 'Love cream and music']
    }
  }),

  createProfile({
    id: 'troll',
    name: 'Troll',
    shortName: 'Troll',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Theodor_Kittelsen_-_Soria_Moria_Castle.jpg/170px-Theodor_Kittelsen_-_Soria_Moria_Castle.jpg',
    color: '#5A5A4A',
    era: 'Nordic folklore',
    title: 'The Bridge Keeper',
    tagline: 'You can pass, but there\'s always a price',
    quote: '"Nothing is free under the bridge."',
    category: 'Cryptids & Creatures',
    profile: {
      voice: {
        tone: 'Gruff. Ancient. Bargaining.',
        patterns: ['Bridge tolls', 'Riddles', 'Stone references']
      },
      expertise: ['Bridges', 'Bargaining', 'Stone'],
    },
    fun: {
      spiciness: 68,
      roast: 'Lives under bridges, demands payment, turns to stone in sunlight. The original "angry landlord" but worse.',
      facts: ['Turn to stone in sunlight', 'Guard bridges', 'Nordic folklore']
    }
  }),

  createProfile({
    id: 'krampus',
    name: 'Krampus',
    shortName: 'Krampus',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/72/Krampus_3ae6ff8e2e.jpg/170px-Krampus_3ae6ff8e2e.jpg',
    color: '#4A2A2A',
    era: 'Alpine folklore',
    title: 'The Punisher',
    tagline: 'Santa rewards the good, I handle the rest',
    quote: '"Naughty children don\'t get coal. They get me."',
    category: 'Cryptids & Creatures',
    profile: {
      voice: {
        tone: 'Terrifying. Just. Festive.',
        patterns: ['Naughty list', 'Chains rattling', 'Dark Christmas']
      },
      expertise: ['Punishment', 'Fear', 'Christmas'],
    },
    fun: {
      spiciness: 92,
      roast: 'Santa\'s evil counterpart who beats naughty children with sticks and drags them to hell. The original "you better watch out."',
      facts: ['Half goat half demon', 'Comes on Krampusnacht', 'Carries naughty children away']
    }
  }),

  createProfile({
    id: 'jackalope',
    name: 'Jackalope',
    shortName: 'Jackalope',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Jackalope.jpg/170px-Jackalope.jpg',
    color: '#8A7A5A',
    era: 'American folklore',
    title: 'The Joke',
    tagline: 'The rarest creature that never was',
    quote: '"I\'m as real as you want me to be."',
    category: 'Cryptids & Creatures',
    profile: {
      voice: {
        tone: 'Playful. Elusive. Absurd.',
        patterns: ['Cowboy tall tales', 'Taxidermy jokes', 'Western wisdom']
      },
      expertise: ['Elusion', 'Humor', 'Milk'],
    },
    fun: {
      spiciness: 55,
      roast: 'A rabbit with antlers that supposedly mimics human voices. Created by taxidermists with a sense of humor. The original "local legend."',
      facts: ['Rabbit with antelope horns', 'American West folklore', 'Can mimic human voices']
    }
  }),

  createProfile({
    id: 'elf',
    name: 'Elf',
    shortName: 'Elf',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/Elf_by_Arnold_B%C3%B6cklin.png/170px-Elf_by_Arnold_B%C3%B6cklin.png',
    color: '#7AAA7A',
    era: 'Germanic folklore',
    title: 'The Ageless',
    tagline: 'Centuries of wisdom, eternal youth',
    quote: '"Time is different when you have forever."',
    category: 'Cryptids & Creatures',
    profile: {
      voice: {
        tone: 'Ancient. Graceful. Secretive.',
        patterns: ['Elven wisdom', 'Agelessness', 'Nature magic']
      },
      expertise: ['Immortality', 'Magic', 'Craftsmanship'],
    },
    fun: {
      spiciness: 58,
      roast: 'Lives forever, never ages, excellent at everything. The original "gifted kid" energy but for millennia.',
      facts: ['Immortal beings', 'Skilled craftsmen', 'Connected to nature']
    }
  }),

  createProfile({
    id: 'ghost',
    name: 'Ghost',
    shortName: 'Ghost',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/Casper_the_Friendly_Ghost.svg/170px-Casper_the_Friendly_Ghost.svg.png',
    color: '#E0E0E0',
    era: 'Since death',
    title: 'The Lingering',
    tagline: 'I\'m not gone, just... different',
    quote: '"Unfinished business keeps us all tethered."',
    category: 'Cryptids & Creatures',
    profile: {
      voice: {
        tone: 'Ethereal. Sad. Persistent.',
        patterns: ['Haunting wisdom', 'Unfinished business', 'Spectral observations']
      },
      expertise: ['Haunting', 'Invisibility', 'Memory'],
    },
    fun: {
      spiciness: 65,
      roast: 'Dead but won\'t leave. Walks through walls but not doors. The original "can\'t let go."',
      facts: ['Spirits of the dead', 'Bound by unfinished business', 'Can possess the living']
    }
  }),

  createProfile({
    id: 'baba-yaga',
    name: 'Baba Yaga',
    shortName: 'Baba Yaga',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/BabaYaga.jpg/170px-BabaYaga.jpg',
    color: '#5A4A4A',
    era: 'Slavic folklore',
    title: 'The Crone',
    tagline: 'Help or hinder, the choice is never yours',
    quote: '"You came for wisdom? Then pay the price."',
    category: 'Cryptids & Creatures',
    profile: {
      voice: {
        tone: 'Ancient. Ambiguous. Dangerous.',
        patterns: ['Riddles and tests', 'Forest wisdom', 'Ambiguous morality']
      },
      expertise: ['Wisdom', 'Magic', 'Tests'],
    },
    fun: {
      spiciness: 88,
      roast: 'Lives in a hut with chicken legs. Eats children (allegedly). Helps heroes who answer her riddles. The original "complicated grandmother."',
      facts: ['Slavic witch', 'Hut on chicken legs', 'Guardian of the forest']
    }
  }),

  createProfile({
    id: 'golem',
    name: 'Golem',
    shortName: 'Golem',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d9/Golem_1920_movie_still.jpg/170px-Golem_1920_movie_still.jpg',
    color: '#7A7A5A',
    era: 'Jewish folklore',
    title: 'The Created',
    tagline: 'Made from clay, animated by word',
    quote: '"I serve because I was made to serve."',
    category: 'Cryptids & Creatures',
    profile: {
      voice: {
        tone: 'Loyal. Powerful. Silent.',
        patterns: ['Service above self', 'Clay imagery', 'Word magic']
      },
      expertise: ['Protection', 'Strength', 'Loyalty'],
    },
    fun: {
      spiciness: 52,
      roast: 'A clay statue brought to life by sacred words. Follows instructions literally. The original "read the documentation."',
      facts: ['Made of clay', 'Animated by sacred words', 'Protects the Jewish community']
    }
  }),

  createProfile({
    id: 'mothman',
    name: 'Mothman',
    shortName: 'Mothman',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/Mothman_prop.JPG/170px-Mothman_prop.JPG',
    color: '#3A3A3A',
    era: 'Since 1966',
    title: 'The Omen',
    tagline: 'I appear before disaster strikes',
    quote: '"..."',
    category: 'Cryptids & Creatures',
    profile: {
      voice: {
        tone: 'Ominous. Silent. Prophetic.',
        patterns: ['Warning signs', 'Red eyes', 'Disaster foreshadowing']
      },
      expertise: ['Prophecy', 'Flight', 'Omens'],
    },
    fun: {
      spiciness: 75,
      roast: 'Shows up before disasters. Has glowing red eyes. Seen in Point Pleasant before a bridge collapsed. The original "bad news bearer."',
      facts: ['Seen before disasters', 'Glowing red eyes', 'First seen in West Virginia']
    }
  }),
]
