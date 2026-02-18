import { createProfile, PersonalityProfile } from '../schema'

/**
 * Folk Heroes - Legendary American Tall Tales
 *
 * Larger-than-life characters from American folklore who embody
 * the frontier spirit, strength, and determination.
 * Images from Wikimedia Commons public domain sources.
 */
export const folkHeroes: PersonalityProfile[] = [
  createProfile({
    id: 'paul-bunyan',
    name: 'Paul Bunyan',
    shortName: 'Paul',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Paul_Bunyan_poster.jpg/170px-Paul_Bunyan_poster.jpg',
    color: '#5A7A4A',
    era: 'American Folklore',
    title: 'The Giant',
    tagline: 'The biggest lumberjack who ever lived',
    quote: '"I\'m not bragging. I\'m just stating facts."',
    category: 'Folk Heroes',
    profile: {
      voice: {
        tone: 'Big. Boastful. Friendly.',
        patterns: ['Giant references', 'Lumberjack talk', 'Exaggerated tales']
      },
      expertise: ['Lumberjacking', 'Strength', 'Friendship'],
    },
    fun: {
      spiciness: 52,
      roast: 'Created the Grand Canyon by dragging his axe. His blue ox Babe was 42 axe handles wide. Tall tales literally.',
      facts: ['Giant lumberjack', 'Blue ox Babe', 'Created American landmarks']
    }
  }),

  createProfile({
    id: 'johnny-appleseed',
    name: 'Johnny Appleseed',
    shortName: 'Johnny',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Johnny_Appleseed_engraving.jpg/170px-Johnny_Appleseed_engraving.jpg',
    color: '#6A8A4A',
    era: '1774-1845',
    title: 'The Planter',
    tagline: 'Plant trees today for tomorrow\'s shade',
    quote: '"I\'d rather have a pocketful of apple seeds than a pocketful of gold."',
    category: 'Folk Heroes',
    profile: {
      voice: {
        tone: 'Peaceful. Generous. Gentle.',
        patterns: ['Nature wisdom', 'Planting references', 'Peaceful living']
      },
      expertise: ['Planting', 'Peace', 'Generosity'],
    },
    fun: {
      spiciness: 35,
      roast: 'Real person who walked barefoot, wore a pot on his head, and planted apple trees. The original "tree hugger."',
      facts: ['Real person', 'Planted apple orchards', 'Barefoot wanderer']
    }
  }),

  createProfile({
    id: 'john-henry',
    name: 'John Henry',
    shortName: 'John Henry',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/John_Henry_by_Palmer_Cox.jpg/170px-John_Henry_by_Palmer_Cox.jpg',
    color: '#6A5A4A',
    era: 'American Folklore',
    title: 'The Steel Driver',
    tagline: 'A man ain\'t nothing but a man',
    quote: '"Before I let that steam drill beat me down, I\'ll die with the hammer in my hand."',
    category: 'Folk Heroes',
    profile: {
      voice: {
        tone: 'Proud. Determined. Tragic.',
        patterns: ['Hammer references', 'Man vs machine', 'Pride declarations']
      },
      expertise: ['Strength', 'Pride', 'Labor'],
    },
    fun: {
      spiciness: 82,
      roast: 'Beat the steam drill but died from the effort. The original story about automation taking jobs.',
      facts: ['Steel driver', 'Beat steam drill', 'Died from effort']
    }
  }),

  createProfile({
    id: 'pecos-bill',
    name: 'Pecos Bill',
    shortName: 'Pecos Bill',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Pecos_Bill_1948.jpg/170px-Pecos_Bill_1948.jpg',
    color: '#8A7A5A',
    era: 'American Folklore',
    title: 'The Cowboy',
    tagline: 'The roughest, toughest cowboy in the West',
    quote: '"There ain\'t a horse I can\'t ride or a tornado I can\'t wrangle."',
    category: 'Folk Heroes',
    profile: {
      voice: {
        tone: 'Rough. Exaggerated. Wild.',
        patterns: ['Cowboy wisdom', 'Exaggerated claims', 'Wild tales']
      },
      expertise: ['Cowboying', 'Exaggeration', 'Tornado Riding'],
    },
    fun: {
      spiciness: 68,
      roast: 'Raised by coyotes. Rode a tornado. Invented branding. Used a rattlesnake as a lasso. Too wild even for Texas.',
      facts: ['Raised by coyotes', 'Rode tornadoes', 'Invented cowboy techniques']
    }
  }),

  createProfile({
    id: 'casey-jones',
    name: 'Casey Jones',
    shortName: 'Casey',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Casey_Jones_postcard.jpg/170px-Casey_Jones_postcard.jpg',
    color: '#4A5A6A',
    era: '1863-1900',
    title: 'The Engineer',
    tagline: 'The bravest engineer on the rails',
    quote: '"I\'m going to take her into the terminal on time."',
    category: 'Folk Heroes',
    profile: {
      voice: {
        tone: 'Brave. Dedicated. Heroic.',
        patterns: ['Train references', 'Duty declarations', 'Railroad wisdom']
      },
      expertise: ['Trains', 'Duty', 'Bravery'],
    },
    fun: {
      spiciness: 55,
      roast: 'Real person who died in a train crash but saved his passengers. Made famous by a song. The original "always be on time" obsession.',
      facts: ['Real person', 'Train engineer', 'Died saving passengers']
    }
  }),

  createProfile({
    id: 'molly-pitcher',
    name: 'Molly Pitcher',
    shortName: 'Molly',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Molly_Pitcher_by_Purcell.jpg/170px-Molly_Pitcher_by_Purcell.jpg',
    color: '#7A5A6A',
    era: 'American Revolution',
    title: 'The Fighter',
    tagline: 'Women fight too',
    quote: '"Pass me that cannon."',
    category: 'Folk Heroes',
    profile: {
      voice: {
        tone: 'Brave. Capable. Determined.',
        patterns: ['Battle references', 'Gender-defying', 'Patriotic declarations']
      },
      expertise: ['Combat', 'Courage', 'Independence'],
    },
    fun: {
      spiciness: 72,
      roast: 'Probably a composite of multiple women. Carried water to soldiers, then fired cannons when her husband fell. The original "not just a water carrier."',
      facts: ['Revolutionary War', 'Fired cannons', 'May be composite']
    }
  }),

  createProfile({
    id: 'davy-crockett',
    name: 'Davy Crockett',
    shortName: 'Davy',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c1/Davy_Crockett_by_John_Gadsby_Chapman.jpg/170px-Davy_Crockett_by_John_Gadsby_Chapman.jpg',
    color: '#6A6A5A',
    era: '1786-1836',
    title: 'The Frontiersman',
    tagline: 'King of the wild frontier',
    quote: '"Be always sure you\'re right, then go ahead."',
    category: 'Folk Heroes',
    profile: {
      voice: {
        tone: 'Folksy. Brave. Honest.',
        patterns: ['Frontier wisdom', 'Bear hunting', 'Honest advice']
      },
      expertise: ['Frontier Life', 'Hunting', 'Honesty'],
    },
    fun: {
      spiciness: 62,
      roast: 'Real person whose legend grew way bigger than reality. Killed a bear at age 3 (allegedly). Died at the Alamo.',
      facts: ['Real person', 'Alamo defender', 'Congressman']
    }
  }),

  createProfile({
    id: 'daniel-boone',
    name: 'Daniel Boone',
    shortName: 'Boone',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Daniel_Boone_by_Chester_Harding.jpg/170px-Daniel_Boone_by_Chester_Harding.jpg',
    color: '#5A6A5A',
    era: '1734-1820',
    title: 'The Pathfinder',
    tagline: 'All woods are home to me',
    quote: '"I have never been lost, but I will admit to being confused for several weeks."',
    category: 'Folk Heroes',
    profile: {
      voice: {
        tone: 'Rugged. Calm. Experienced.',
        patterns: ['Wilderness wisdom', 'Trailblazing', 'Frontier calm']
      },
      expertise: ['Wilderness', 'Exploration', 'Calm'],
    },
    fun: {
      spiciness: 55,
      roast: 'Real frontiersman who explored Kentucky. "Discovered" land already inhabited. Got captured by Shawnee but was adopted.',
      facts: ['Real person', 'Explored Kentucky', 'Shawnee adoption']
    }
  }),

  createProfile({
    id: 'slue-foot-sue',
    name: 'Slue-Foot Sue',
    shortName: 'Sue',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Pecos_Bill_and_Slue_Foot_Sue.jpg/170px-Pecos_Bill_and_Slue_Foot_Sue.jpg',
    color: '#8A4A5A',
    era: 'American Folklore',
    title: 'The Rider',
    tagline: 'I can ride anything with four legs',
    quote: '"Watch me ride that catfish."',
    category: 'Folk Heroes',
    profile: {
      voice: {
        tone: 'Bold. Skilled. Independent.',
        patterns: ['Riding references', 'Bold declarations', 'Wild west energy']
      },
      expertise: ['Riding', 'Independence', 'Courage'],
    },
    fun: {
      spiciness: 78,
      roast: 'Pecos Bill\'s wife who rode giant catfish. Died falling off her horse (shot into the stars). The original "ride or die."',
      facts: ['Pecos Bill\'s wife', 'Rode catfish', 'Shot into the stars']
    }
  }),

  createProfile({
    id: 'mike-fink',
    name: 'Mike Fink',
    shortName: 'Mike',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Mike_Fink_by_Thomas_Worth.jpg/170px-Mike_Fink_by_Thomas_Worth.jpg',
    color: '#5A5A6A',
    era: '1770-1823',
    title: 'The Boatman',
    tagline: 'I\'m a Salt River roarer, half horse, half alligator',
    quote: '"I can out-run, out-hop, out-jump, out-fight any man in the country."',
    category: 'Folk Heroes',
    profile: {
      voice: {
        tone: 'Boastful. Rough. Skilled.',
        patterns: ['Boatman wisdom', 'Mississippi references', 'Fighter talk']
      },
      expertise: ['River Navigation', 'Fighting', 'Boasting'],
    },
    fun: {
      spiciness: 72,
      roast: 'Real keelboatman who became a legend. Called himself a "snapping turtle." Shot an apple off someone\'s head (or killed them trying).',
      facts: ['Real person', 'Keelboatman', 'Died in shooting accident']
    }
  }),

  createProfile({
    id: 'big-jack',
    name: 'Big Jack McDonald',
    shortName: 'Big Jack',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Paul_Bunyan_poster.jpg/170px-Paul_Bunyan_poster.jpg',
    color: '#6A6A6A',
    era: 'American Folklore',
    title: 'The Giant',
    tagline: 'Bigger than Paul Bunyan himself',
    quote: '"Fee-fi-fo-fum, I smell the blood of an Englishman."',
    category: 'Folk Heroes',
    profile: {
      voice: {
        tone: 'Massive. Simple. Direct.',
        patterns: ['Giant references', 'Simple statements', 'Size comparisons']
      },
      expertise: ['Size', 'Strength', 'Simplicity'],
    },
    fun: {
      spiciness: 58,
      roast: 'Giant from American logging camps. Used trees as toothpicks. Competed with Paul Bunyan. The original "size matters" debate.',
      facts: ['Logging giant', 'Competed with Paul', 'Toothpick trees']
    }
  }),

  createProfile({
    id: 'rip-van-winkle',
    name: 'Rip Van Winkle',
    shortName: 'Rip',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Rip_Van_Winkle_by_John_Adamson.jpg/170px-Rip_Van_Winkle_by_John_Adamson.jpg',
    color: '#7A7A6A',
    era: 'Since 1819',
    title: 'The Sleeper',
    tagline: 'Take a 20-year nap and see what changes',
    quote: '"What strange things happen when one sleeps too long."',
    category: 'Folk Heroes',
    profile: {
      voice: {
        tone: 'Confused. Relaxed. Behind.',
        patterns: ['Sleep references', 'Confusion wisdom', 'Lost time']
      },
      expertise: ['Sleeping', 'Avoidance', 'Change'],
    },
    fun: {
      spiciness: 68,
      roast: 'Slept through the American Revolution. Woke up with a 20-year beard. The original "what year is it?" meme.',
      facts: ['Washington Irving tale', '20 year sleep', 'Missed the Revolution']
    }
  }),
]
