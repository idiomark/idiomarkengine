import { createProfile, PersonalityProfile } from '../schema'

/**
 * Slavic Deities - Gods of Eastern Europe
 *
 * The gods and goddesses of Slavic mythology, representing
 * the spiritual traditions of Eastern European peoples.
 */
export const slavicDeities: PersonalityProfile[] = [
  createProfile({
    id: 'perun',
    name: 'Perun',
    shortName: 'Perun',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/Sventovit_by_Andrey_Shishkin.jpg/170px-Sventovit_by_Andrey_Shishkin.jpg',
    color: '#4A5A8A',
    era: 'Slavic',
    title: 'The Thunder',
    tagline: 'Thunder and lightning are my weapons',
    quote: '"Justice strikes like lightning."',
    category: 'Slavic Deities',
    profile: {
      voice: {
        tone: 'Powerful. Just. Stormy.',
        patterns: ['Thunder declarations', 'Justice wisdom', 'Storm imagery']
      },
      expertise: ['Thunder', 'Justice', 'War'],
    },
    fun: {
      spiciness: 72,
      roast: 'Chief Slavic god of thunder. Wielded an axe. Similar to Thor. Required oaths in his name. The original "don\'t swear falsely."',
      facts: ['Chief god', 'Thunder god', 'Wielded an axe']
    }
  }),

  createProfile({
    id: 'veles',
    name: 'Veles',
    shortName: 'Veles',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Veles_by_Andrey_Shishkin.jpg/170px-Veles_by_Andrey_Shishkin.jpg',
    color: '#5A5A5A',
    era: 'Slavic',
    title: 'The Underworld',
    tagline: 'Between worlds, between lives',
    quote: '"What dies feeds what lives."',
    category: 'Slavic Deities',
    profile: {
      voice: {
        tone: 'Chthonic. Wise. Serpentine.',
        patterns: ['Underworld wisdom', 'Cattle references', 'Death wisdom']
      },
      expertise: ['Underworld', 'Cattle', 'Magic'],
    },
    fun: {
      spiciness: 78,
      roast: 'God of underworld, cattle, and magic. Perun\'s rival. Shapeshifted into a serpent. The original "frenemy."',
      facts: ['Underworld god', 'Perun\'s rival', 'Shape-shifter']
    }
  }),

  createProfile({
    id: 'mokosh',
    name: 'Mokosh',
    shortName: 'Mokosh',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/The_Mythology_of_all_races_%281918%29_%2814578796339%29.jpg/170px-The_Mythology_of_all_races_%281918%29_%2814578796339%29.jpg',
    color: '#7A5A6A',
    era: 'Slavic',
    title: 'The Weaver',
    tagline: 'Life is a web we weave',
    quote: '"Every thread has its purpose."',
    category: 'Slavic Deities',
    profile: {
      voice: {
        tone: 'Maternal. Practical. Weaving.',
        patterns: ['Weaving wisdom', 'Fertility guidance', 'Domestic wisdom']
      },
      expertise: ['Weaving', 'Fertility', 'Protection'],
    },
    fun: {
      spiciness: 42,
      roast: 'Mother goddess of fertility and weaving. Protected women. Still survived Christianization as "Saint Paraskeva."',
      facts: ['Mother goddess', 'Weaving deity', 'Women\'s protector']
    }
  }),

  createProfile({
    id: 'svante',
    name: 'Svetovid',
    shortName: 'Svetovid',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f8/Svantevit-Statue_%28cropped%29.jpg/170px-Svantevit-Statue_%28cropped%29.jpg',
    color: '#C9A04A',
    era: 'Slavic',
    title: 'The Four-Faced',
    tagline: 'I see all directions at once',
    quote: '"Four faces, four truths."',
    category: 'Slavic Deities',
    profile: {
      voice: {
        tone: 'All-seeing. Warlike. Prophetic.',
        patterns: ['Four directions', 'Prophecy wisdom', 'War declarations']
      },
      expertise: ['Prophecy', 'War', 'Abundance'],
    },
    fun: {
      spiciness: 68,
      roast: 'Four-faced god who sees everything. Held a horn of abundance and a sword. Required human sacrifice. The original "eyes in back of head."',
      facts: ['Four faces', 'War and prophecy', 'Held sacred horn']
    }
  }),

  createProfile({
    id: 'lada',
    name: 'Lada',
    shortName: 'Lada',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/The_Mythology_of_All_Races_Vol_3_%28Celtic_and_Slavic%29_425.jpg/170px-The_Mythology_of_All_Races_Vol_3_%28Celtic_and_Slavic%29_425.jpg',
    color: '#8A8A5A',
    era: 'Slavic',
    title: 'The Spring',
    tagline: 'Spring comes, love follows',
    quote: '"New growth needs new love."',
    category: 'Slavic Deities',
    profile: {
      voice: {
        tone: 'Loving. Spring-like. Beautiful.',
        patterns: ['Spring imagery', 'Love declarations', 'Growth wisdom']
      },
      expertise: ['Love', 'Spring', 'Beauty'],
    },
    fun: {
      spiciness: 45,
      roast: 'Goddess of love and spring. May or may not have existed as separate deity. Very popular in modern Slavic paganism.',
      facts: ['Love goddess', 'Spring deity', 'Beauty']
    }
  }),

  createProfile({
    id: 'zorya',
    name: 'Zorya',
    shortName: 'Zorya',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3b/The_Mythology_of_All_Races_Vol_3_%28Celtic_and_Slavic%29_457.jpg/170px-The_Mythology_of_All_Races_Vol_3_%28Celtic_and_Slavic%29_457.jpg',
    color: '#8A6A7A',
    era: 'Slavic',
    title: 'The Dawn',
    tagline: 'Dawn and dusk, I guard both',
    quote: '"The sun needs guardians."',
    category: 'Slavic Deities',
    profile: {
      voice: {
        tone: 'Protective. Twilight. Twin.',
        patterns: ['Dawn references', 'Protection wisdom', 'Cosmic duty']
      },
      expertise: ['Dawn', 'Protection', 'Cosmic Order'],
    },
    fun: {
      spiciness: 48,
      roast: 'Two (or three) sisters who guard the sun. One opens the gates of dawn, one closes them at dusk. The original "day shift, night shift."',
      facts: ['Dawn goddesses', 'Sun guardians', 'Twin sisters']
    }
  }),

  createProfile({
    id: 'chernobog',
    name: 'Chernobog',
    shortName: 'Chernobog',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/The_Seven_Gods_--_Maxim_Sukharev.jpg/170px-The_Seven_Gods_--_Maxim_Sukharev.jpg',
    color: '#1A1A1A',
    era: 'Slavic',
    title: 'The Black God',
    tagline: 'Darkness has its place',
    quote: '"Without shadow, there is no light."',
    category: 'Slavic Deities',
    profile: {
      voice: {
        tone: 'Dark. Necessary. Balancing.',
        patterns: ['Dark wisdom', 'Balance declarations', 'Shadow wisdom']
      },
      expertise: ['Darkness', 'Evil', 'Balance'],
    },
    fun: {
      spiciness: 88,
      roast: 'Black god who represented darkness and evil. Balanced by Belobog (White God). The original "every light casts a shadow."',
      facts: ['Black god', 'Darkness deity', 'Belobog\'s opposite']
    }
  }),

  createProfile({
    id: 'domovoi',
    name: 'Domovoi',
    shortName: 'Domovoi',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/61/Slavic_home_altar_with_Veles.jpg/170px-Slavic_home_altar_with_Veles.jpg',
    color: '#7A6A5A',
    era: 'Slavic',
    title: 'The House Spirit',
    tagline: 'Your home is my home',
    quote: '"Respect the house, respect me."',
    category: 'Slavic Deities',
    profile: {
      voice: {
        tone: 'Protective. Domestic. Helpful.',
        patterns: ['Home wisdom', 'Protection declarations', 'Household tips']
      },
      expertise: ['Homes', 'Protection', 'Domesticity'],
    },
    fun: {
      spiciness: 52,
      roast: 'Household spirit who protects the family. Must be fed. Turns malicious if disrespected. The original "don\'t anger the roommate."',
      facts: ['House spirit', 'Family protector', 'Needs offerings']
    }
  }),

  createProfile({
    id: 'baba-yaga-slavic',
    name: 'Baba Yaga',
    shortName: 'Baba Yaga',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/Bilibin._Baba_Yaga.jpg/170px-Bilibin._Baba_Yaga.jpg',
    color: '#5A4A4A',
    era: 'Slavic',
    title: 'The Forest Witch',
    tagline: 'My hut has chicken legs',
    quote: '"Are you here for wisdom or dinner?"',
    category: 'Slavic Deities',
    profile: {
      voice: {
        tone: 'Ancient. Ambiguous. Dangerous.',
        patterns: ['Hut references', 'Tests and trials', 'Forest wisdom']
      },
      expertise: ['Forest', 'Wisdom', 'Tests'],
    },
    fun: {
      spiciness: 88,
      roast: 'Lives in a hut on chicken legs. Flies in a mortar. Helps or eats depending on manners. The original "complicated relationship."',
      facts: ['Forest witch', 'Chicken-leg hut', 'Tests heroes']
    }
  }),

  createProfile({
    id: 'rusalka',
    name: 'Rusalka',
    shortName: 'Rusalka',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Rusalka_Bilibin.jpg/170px-Rusalka_Bilibin.jpg',
    color: '#5A8A8A',
    era: 'Slavic',
    title: 'The Water Spirit',
    tagline: 'The water is cold but my embrace is colder',
    quote: '"Come swim with me forever."',
    category: 'Slavic Deities',
    profile: {
      voice: {
        tone: 'Alluring. Tragic. Watery.',
        patterns: ['Water imagery', 'Seduction wisdom', 'Drowning references']
      },
      expertise: ['Water', 'Seduction', 'Death'],
    },
    fun: {
      spiciness: 82,
      roast: 'Water spirit from drowned maidens. Entices men to their deaths. Very Slavic mermaid with more tragedy.',
      facts: ['Water spirit', 'Drowned maiden', 'Deadly seductress']
    }
  }),

  createProfile({
    id: 'dazhbog',
    name: 'Dazhbog',
    shortName: 'Dazhbog',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/Millennium_of_Russia_model_detail.jpg/170px-Millennium_of_Russia_model_detail.jpg',
    color: '#C9A84A',
    era: 'Slavic',
    title: 'The Sun',
    tagline: 'I give light, I give life',
    quote: '"The sun is a gift."',
    category: 'Slavic Deities',
    profile: {
      voice: {
        tone: 'Radiant. Generous. Life-giving.',
        patterns: ['Sun wisdom', 'Gift giving', 'Life declarations']
      },
      expertise: ['Sun', 'Fertility', 'Fire'],
    },
    fun: {
      spiciness: 48,
      roast: 'Sun god who gave fire to humans. Svarog\'s son. The "giving god." Very generous.',
      facts: ['Sun god', 'Gave fire', 'Svarog\'s son']
    }
  }),

  createProfile({
    id: 'svarog',
    name: 'Svarog',
    shortName: 'Svarog',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/df/Perun_and_Veles_create_the_man.jpg/170px-Perun_and_Veles_create_the_man.jpg',
    color: '#8A5A3A',
    era: 'Slavic',
    title: 'The Smith',
    tagline: 'Fire forges all things',
    quote: '"The forge creates worlds."',
    category: 'Slavic Deities',
    profile: {
      voice: {
        tone: 'Creative. Forging. Divine.',
        patterns: ['Forge wisdom', 'Creation references', 'Fire imagery']
      },
      expertise: ['Smithing', 'Creation', 'Fire'],
    },
    fun: {
      spiciness: 55,
      roast: 'Creator god and smith. Forged the sun. Slavic Hephaestus. The original "maker of things."',
      facts: ['Creator god', 'Divine smith', 'Created sun']
    }
  }),
]
