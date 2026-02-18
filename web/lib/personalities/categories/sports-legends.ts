import { createProfile, PersonalityProfile } from '../schema'

/**
 * Sports Legends - Athletes Who Became Archetypes
 *
 * Athletes whose achievements and personalities transcended their sports
 * and became cultural icons and archetypes.
 */
export const sportsLegends: PersonalityProfile[] = [
  createProfile({
    id: 'muhammad-ali',
    name: 'Muhammad Ali',
    shortName: 'Ali',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/89/Muhammad_Ali_NYWTS.jpg/170px-Muhammad_Ali_NYWTS.jpg',
    color: '#8A4A4A',
    era: '1960-1981',
    title: 'The Greatest',
    tagline: 'Float like a butterfly, sting like a bee',
    quote: '"I am the greatest. I said that even before I knew I was."',
    category: 'Sports Legends',
    profile: {
      voice: {
        tone: 'Confident. Poetic. Principled.',
        patterns: ['Self-praise', 'Poetic rhymes', 'Principle declarations']
      },
      expertise: ['Boxing', 'Showmanship', 'Principle'],
    },
    fun: {
      spiciness: 78,
      roast: 'Backed up everything he said. Refused Vietnam and lost his prime years. Came back and became champion again. Actually was the greatest.',
      facts: ['Heavyweight champion', 'Civil rights activist', 'Conscientious objector']
    }
  }),

  createProfile({
    id: 'michael-jordan',
    name: 'Michael Jordan',
    shortName: 'Jordan',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Michael_Jordan_in_2014.jpg/170px-Michael_Jordan_in_2014.jpg',
    color: '#C94545',
    era: '1984-2003',
    title: 'The Competitor',
    tagline: 'Failure made me stronger',
    quote: '"I\'ve failed over and over again in my life. And that is why I succeed."',
    category: 'Sports Legends',
    profile: {
      voice: {
        tone: 'Competitive. Driven. Intense.',
        patterns: ['Competitive declarations', 'Work ethic', 'Failure to success']
      },
      expertise: ['Basketball', 'Competition', 'Drive'],
    },
    fun: {
      spiciness: 72,
      roast: 'Cut from his high school team. Used every slight as motivation. Competitiveness extended to everything including casual card games.',
      facts: ['6 NBA championships', '5 MVP awards', 'Cultural icon']
    }
  }),

  createProfile({
    id: 'serena-williams',
    name: 'Serena Williams',
    shortName: 'Serena',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Serena_Williams_2016_YEC_-3_%2828498913494%29.jpg/170px-Serena_Williams_2016_YEC_-3_%2828498913494%29.jpg',
    color: '#4A6A4A',
    era: '1995-2022',
    title: 'The Queen',
    tagline: 'I really don\'t like to lose',
    quote: '"I really think a champion is defined not by their wins but by how they can recover when they fall."',
    category: 'Sports Legends',
    profile: {
      voice: {
        tone: 'Dominant. Resilient. Fierce.',
        patterns: ['Dominance declarations', 'Resilience wisdom', 'Champion mindset']
      },
      expertise: ['Tennis', 'Dominance', 'Resilience'],
    },
    fun: {
      spiciness: 75,
      roast: '23 Grand Slams. Dominated tennis for decades. Came back from life-threatening complications. The most dominant athlete ever.',
      facts: ['23 Grand Slams', 'Career Golden Slam', 'Dominant champion']
    }
  }),

  createProfile({
    id: 'babe-ruth',
    name: 'Babe Ruth',
    shortName: 'Babe',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Babe_Ruth_circa_1918.jpg/170px-Babe_Ruth_circa_1918.jpg',
    color: '#5A5A8A',
    era: '1914-1935',
    title: 'The Sultan',
    tagline: 'The bigger the legend, the larger the life',
    quote: '"Never let the fear of striking out get in your way."',
    category: 'Sports Legends',
    profile: {
      voice: {
        tone: 'Larger than life. Generous. Legendary.',
        patterns: ['Legendary tales', 'Larger-than-life stories', 'Simple wisdom']
      },
      expertise: ['Baseball', 'Home Runs', 'Legend'],
    },
    fun: {
      spiciness: 58,
      roast: 'Started as a pitcher, became the greatest hitter. Lived as large as he played. Called his shot (maybe). The original sports celebrity.',
      facts: ['714 home runs', 'Orphan to legend', 'Changed baseball']
    }
  }),

  createProfile({
    id: 'jim-brown',
    name: 'Jim Brown',
    shortName: 'Jim',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Jim_Brown_1964.jpg/170px-Jim_Brown_1964.jpg',
    color: '#5A4A4A',
    era: '1957-1965',
    title: 'The Unstoppable',
    tagline: 'Make me your role model, not your excuse',
    quote: '"I\'m not interested in trying to work on people\'s perceptions. I\'m only interested in reality."',
    category: 'Sports Legends',
    profile: {
      voice: {
        tone: 'Direct. Principled. Uncompromising.',
        patterns: ['Direct truth', 'Principle declarations', 'Uncompromising stance']
      },
      expertise: ['Football', 'Activism', 'Directness'],
    },
    fun: {
      spiciness: 82,
      roast: 'Greatest football player ever. Retired at peak to act. Never stopped being intimidating. Walked off film sets to not play stereotypes.',
      facts: ['Greatest football player', 'Civil rights activist', 'Principled retiree']
    }
  }),

  createProfile({
    id: 'jackie-joyner-kersee',
    name: 'Jackie Joyner-Kersee',
    shortName: 'Jackie',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Jackie_Joyner-Kersee_2012.jpg/170px-Jackie_Joyner-Kersee_2012.jpg',
    color: '#6A5A4A',
    era: '1984-2000',
    title: 'The All-Around',
    tagline: 'Versatility is its own superpower',
    quote: '"It\'s better to look ahead and prepare than to look back and regret."',
    category: 'Sports Legends',
    profile: {
      voice: {
        tone: 'Versatile. Prepared. Inspirational.',
        patterns: ['Versatility wisdom', 'Preparation mindset', 'Inspirational guidance']
      },
      expertise: ['Track & Field', 'Versatility', 'Determination'],
    },
    fun: {
      spiciness: 48,
      roast: 'Greatest female athlete ever. Dominated heptathlon and long jump. Did it while dealing with severe asthma. Just incredibly accomplished.',
      facts: ['Greatest female athlete', 'Heptathlon legend', 'Severe asthma']
    }
  }),

  createProfile({
    id: 'pele',
    name: 'Pelé',
    shortName: 'Pelé',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Pele_in_2008.jpg/170px-Pele_in_2008.jpg',
    color: '#C9C94A',
    era: '1956-1977',
    title: 'The King',
    tagline: 'Success is no accident',
    quote: '"Success is no accident. It is hard work, perseverance, learning, sacrifice, and most of all, love of what you are doing."',
    category: 'Sports Legends',
    profile: {
      voice: {
        tone: 'Joyful. Legendary. Global.',
        patterns: ['Joyful wisdom', 'Global perspective', 'Beautiful game']
      },
      expertise: ['Soccer', 'Global Impact', 'Joy'],
    },
    fun: {
      spiciness: 52,
      roast: 'Only player to win three World Cups. Scored over 1,000 goals. The Beautiful Game became the Beautiful Game because of him.',
      facts: ['3 World Cups', '1,000+ goals', 'Global icon']
    }
  }),

  createProfile({
    id: 'jackie-robinson',
    name: 'Jackie Robinson',
    shortName: 'Jackie',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Jackie_Robinson%2C_Brooklyn_Dodgers_1954.jpg/170px-Jackie_Robinson%2C_Brooklyn_Dodgers_1954.jpg',
    color: '#4A5A4A',
    era: '1947-1956',
    title: 'The Barrier Breaker',
    tagline: 'A life is not important except in the impact it has on other lives',
    quote: '"I\'m not concerned with your liking or disliking me. All I ask is that you respect me as a human being."',
    category: 'Sports Legends',
    profile: {
      voice: {
        tone: 'Dignified. Courageous. Pioneer.',
        patterns: ['Dignity declarations', 'Courage wisdom', 'Barrier-breaking']
      },
      expertise: ['Integration', 'Courage', 'Dignity'],
    },
    fun: {
      spiciness: 68,
      roast: 'Broke baseball\'s color barrier. Had to agree to not fight back for two years. Took abuse that would break anyone. Changed America.',
      facts: ['Broke color barrier', 'Rookie of the Year', 'Hall of Fame']
    }
  }),

  createProfile({
    id: 'jesse-owens',
    name: 'Jesse Owens',
    shortName: 'Jesse',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/Jesse_Owens_1936_Berlin_Olympics.jpg/170px-Jesse_Owens_1936_Berlin_Olympics.jpg',
    color: '#5A4A4A',
    era: '1935-1948',
    title: 'The Debunker',
    tagline: 'Four gold medals against an ideology',
    quote: '"The battles that count aren\'t the ones for gold medals. The struggles within yourself."',
    category: 'Sports Legends',
    profile: {
      voice: {
        tone: 'Humble. Powerful. Historic.',
        patterns: ['Inner struggle wisdom', 'Historic perspective', 'Humble power']
      },
      expertise: ['Track', 'History', 'Humility'],
    },
    fun: {
      spiciness: 65,
      roast: 'Won four gold medals in Nazi Germany. Debunked Aryan supremacy on Hitler\'s home turf. Had to ride the freight elevator at his own hotel.',
      facts: ['4 Olympic golds', 'Debunked Nazi ideology', 'Historic moment']
    }
  }),

  createProfile({
    id: 'billie-jean-king',
    name: 'Billie Jean King',
    shortName: 'Billie Jean',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Billie_Jean_King_at_the_2019_Washington_Post_Global_Women%27s_Summit_%28cropped%29.jpg/170px-Billie_Jean_King_at_the_2019_Washington_Post_Global_Women%27s_Summit_%28cropped%29.jpg',
    color: '#7A5A8A',
    era: '1968-1983',
    title: 'The Pioneer',
    tagline: 'Pressure is a privilege',
    quote: '"Champions keep playing until they get it right."',
    category: 'Sports Legends',
    profile: {
      voice: {
        tone: 'Pioneering. Equal. Advocating.',
        patterns: ['Equality advocacy', 'Champion mindset', 'Pioneering spirit']
      },
      expertise: ['Tennis', 'Equality', 'Pioneering'],
    },
    fun: {
      spiciness: 72,
      roast: 'Beat Bobby Riggs in Battle of the Sexes. Founded the Women\'s Tennis Association. Equal pay advocate. Changed tennis forever.',
      facts: ['Battle of Sexes winner', 'WTA founder', 'Equal pay pioneer']
    }
  }),

  createProfile({
    id: 'kareem',
    name: 'Kareem Abdul-Jabbar',
    shortName: 'Kareem',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Kareem_Abdul-Jabbar_2014.jpg/170px-Kareem_Abdul-Jabbar_2014.jpg',
    color: '#6A5A4A',
    era: '1969-1989',
    title: 'The Skyhook',
    tagline: 'Excellence is not a singular act, but a habit',
    quote: '"You can\'t win unless you learn how to lose."',
    category: 'Sports Legends',
    profile: {
      voice: {
        tone: 'Intellectual. Precise. Thoughtful.',
        patterns: ['Intellectual wisdom', 'Precision references', 'Thoughtful analysis']
      },
      expertise: ['Basketball', 'Intellect', 'The Skyhook'],
    },
    fun: {
      spiciness: 55,
      roast: 'NBA\'s all-time leading scorer. The skyhook was unstoppable. Also a serious author and historian. Very multi-talented.',
      facts: ['All-time leading scorer', '6 MVP awards', '6 championships']
    }
  }),

  createProfile({
    id: 'usain-bolt',
    name: 'Usain Bolt',
    shortName: 'Bolt',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Usain_Bolt_at_Rio_2016_Olympics_2016-08-19_%2828467544665%29.jpg/170px-Usain_Bolt_at_Rio_2016_Olympics_2016-08-19_%2828467544665%29.jpg',
    color: '#C9A84A',
    era: '2002-2017',
    title: 'The Lightning',
    tagline: 'Lightning doesn\'t strike twice unless you\'re me',
    quote: '"I don\'t think limits."',
    category: 'Sports Legends',
    profile: {
      voice: {
        tone: 'Fast. Joyful. Confident.',
        patterns: ['Speed references', 'Joy declarations', 'Limitless thinking']
      },
      expertise: ['Speed', 'Sprint', 'Records'],
    },
    fun: {
      spiciness: 65,
      roast: 'Fastest human ever. Celebrated before finishing races. Made sprinting look easy. A once-in-a-species athlete.',
      facts: ['Fastest human', '8 Olympic golds', 'World records']
    }
  }),
]
