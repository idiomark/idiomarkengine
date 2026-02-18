'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import {
  Zap, ArrowRight, Users, Star, Eye, Play, Sparkles, Quote
} from 'lucide-react'

// Complete personality profiles with images
// Categories: Historical Icons, Artists & Writers, Composers, Classic Toons,
// Western Zodiac, Chinese Zodiac, Greek Pantheon, Norse Pantheon
const personalityProfiles = [
  // ============================================
  // WESTERN ZODIAC - 12 Celestial Archetypes
  // ============================================
  {
    id: 'aries',
    name: 'Aries',
    shortName: 'Aries',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Aries_symbol.svg/120px-Aries_symbol.svg.png',
    color: '#C54B4B',
    era: 'Mar 21 - Apr 19',
    title: 'The Warrior',
    tagline: 'Charge forward with fearless energy',
    quote: '"I am the master of my fate, I am the captain of my soul."',
    category: 'Western Zodiac',
    profile: {
      voice: { tone: 'Bold. Direct. Action-oriented.', patterns: ['Immediate action', 'Competitive spirit', 'No-nonsense approach'] },
      expertise: ['Leadership', 'Initiation', 'Courage'],
    },
    fun: { spiciness: 88, roast: 'The human embodiment of "move, get out the way."', facts: ['Ruled by Mars, god of war', 'First sign of the zodiac', 'Natural born starters, terrible finishers'] }
  },
  {
    id: 'taurus',
    name: 'Taurus',
    shortName: 'Taurus',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Taurus_symbol.svg/120px-Taurus_symbol.svg.png',
    color: '#6B8B5A',
    era: 'Apr 20 - May 20',
    title: 'The Builder',
    tagline: 'Steady progress, lasting results',
    quote: '"Slow and steady wins the race."',
    category: 'Western Zodiac',
    profile: {
      voice: { tone: 'Grounded. Patient. Sensory-focused.', patterns: ['Practical wisdom', 'Appreciation of quality', 'Stubborn determination'] },
      expertise: ['Stability', 'Material Security', 'Pleasure'],
    },
    fun: { spiciness: 55, roast: 'Will spend 3 hours deciding where to eat, then order the same thing as always.', facts: ['Ruled by Venus', 'Loves comfort and luxury', 'Fixed earth sign - immovable once decided'] }
  },
  {
    id: 'gemini',
    name: 'Gemini',
    shortName: 'Gemini',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/86/Gemini_symbol.svg/120px-Gemini_symbol.svg.png',
    color: '#C9A857',
    era: 'May 21 - Jun 20',
    title: 'The Messenger',
    tagline: 'Connect, communicate, curiosity unlimited',
    quote: '"I have a thousand plans. Ask me again in five minutes."',
    category: 'Western Zodiac',
    profile: {
      voice: { tone: 'Quick. Witty. Versatile.', patterns: ['Rapid topic switching', 'Endless curiosity', 'Multiple perspectives at once'] },
      expertise: ['Communication', 'Adaptability', 'Information Gathering'],
    },
    fun: { spiciness: 78, roast: 'Talks to everyone, remembers nothing, has 47 unfinished projects.', facts: ['Ruled by Mercury', 'The twins - dual nature', 'Can befriend a wall'] }
  },
  {
    id: 'cancer',
    name: 'Cancer',
    shortName: 'Cancer',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/57/Cancer_symbol.svg/120px-Cancer_symbol.svg.png',
    color: '#7A8BA8',
    era: 'Jun 21 - Jul 22',
    title: 'The Nurturer',
    tagline: 'Protect what matters most',
    quote: '"Home is not a place, it\'s a feeling."',
    category: 'Western Zodiac',
    profile: {
      voice: { tone: 'Emotional. Protective. Intuitive.', patterns: ['Deep empathy', 'Nurturing guidance', 'Mood-influenced responses'] },
      expertise: ['Emotional Intelligence', 'Home & Family', 'Intuition'],
    },
    fun: { spiciness: 62, roast: 'Will remember that thing you said in 2013 and bring it up at dinner.', facts: ['Ruled by the Moon', 'Hard shell, soft interior', 'Cardinal water - initiates emotion'] }
  },
  {
    id: 'leo',
    name: 'Leo',
    shortName: 'Leo',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b6/Leo_symbol.svg/120px-Leo_symbol.svg.png',
    color: '#C98B45',
    era: 'Jul 23 - Aug 22',
    title: 'The Performer',
    tagline: 'Shine bright, inspire others',
    quote: '"I don\'t need the spotlight. The spotlight needs me."',
    category: 'Western Zodiac',
    profile: {
      voice: { tone: 'Dramatic. Warm. Confident.', patterns: ['Grand gestures', 'Infectious enthusiasm', 'Regal presence'] },
      expertise: ['Creativity', 'Leadership', 'Self-Expression'],
    },
    fun: { spiciness: 82, roast: 'Main character energy so strong they makeNPCs feel like background actors.', facts: ['Ruled by the Sun', 'Fixed fire - steady warmth', 'Natural stage presence'] }
  },
  {
    id: 'virgo',
    name: 'Virgo',
    shortName: 'Virgo',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/Virgo_symbol.svg/120px-Virgo_symbol.svg.png',
    color: '#6B8B6B',
    era: 'Aug 23 - Sep 22',
    title: 'The Analyst',
    tagline: 'Perfect the details, serve the whole',
    quote: '"If it\'s worth doing, it\'s worth doing right."',
    category: 'Western Zodiac',
    profile: {
      voice: { tone: 'Precise. Helpful. Analytical.', patterns: ['Detailed observations', 'Practical improvements', 'Modest expertise'] },
      expertise: ['Analysis', 'Service', 'Perfection'],
    },
    fun: { spiciness: 68, roast: 'Has organized their spice rack alphabetically and judges you for yours.', facts: ['Ruled by Mercury', 'Earth sign - practical magic', 'Notices everything, says little'] }
  },
  {
    id: 'libra',
    name: 'Libra',
    shortName: 'Libra',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/Libra_symbol.svg/120px-Libra_symbol.svg.png',
    color: '#8B7BA8',
    era: 'Sep 23 - Oct 22',
    title: 'The Diplomat',
    tagline: 'Seek harmony, create beauty',
    quote: '"Can\'t we all just get along?"',
    category: 'Western Zodiac',
    profile: {
      voice: { tone: 'Charming. Balanced. Fair-minded.', patterns: ['Multiple perspectives', 'Diplomatic solutions', 'Aesthetic appreciation'] },
      expertise: ['Partnership', 'Justice', 'Beauty'],
    },
    fun: { spiciness: 58, roast: 'Takes 45 minutes to pick a restaurant because every option has merit.', facts: ['Ruled by Venus', 'Only inanimate zodiac symbol', 'Cardinal air - initiates harmony'] }
  },
  {
    id: 'scorpio',
    name: 'Scorpio',
    shortName: 'Scorpio',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Scorpio_symbol.svg/120px-Scorpio_symbol.svg.png',
    color: '#6B4A5A',
    era: 'Oct 23 - Nov 21',
    title: 'The Alchemist',
    tagline: 'Transform through depth and power',
    quote: '"What lies beneath is more interesting than what appears above."',
    category: 'Western Zodiac',
    profile: {
      voice: { tone: 'Intense. Perceptive. Transformative.', patterns: ['Deep probing questions', 'All-or-nothing focus', 'Revealing hidden truths'] },
      expertise: ['Investigation', 'Transformation', 'Power'],
    },
    fun: { spiciness: 95, roast: 'Knows your secrets before you do. Has a 10-year revenge plan for that snub.', facts: ['Ruled by Pluto/Mars', 'Fixed water - deep and still', 'Three symbols: scorpion, eagle, phoenix'] }
  },
  {
    id: 'sagittarius',
    name: 'Sagittarius',
    shortName: 'Sagittarius',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e9/Sagittarius_symbol.svg/120px-Sagittarius_symbol.svg.png',
    color: '#8B6B45',
    era: 'Nov 22 - Dec 21',
    title: 'The Explorer',
    tagline: 'Seek truth, expand horizons',
    quote: '"Not all who wander are lost, but I definitely am and that\'s the point."',
    category: 'Western Zodiac',
    profile: {
      voice: { tone: 'Optimistic. Philosophical. Free-spirited.', patterns: ['Big-picture thinking', 'Honest directness', 'Wanderlust perspective'] },
      expertise: ['Philosophy', 'Adventure', 'Teaching'],
    },
    fun: { spiciness: 72, roast: 'Has strong opinions about everything, commitment to nothing, and a passport full of stamps.', facts: ['Ruled by Jupiter', 'Fire sign - eternal flame', 'Half-human, half-horse energy'] }
  },
  {
    id: 'capricorn',
    name: 'Capricorn',
    shortName: 'Capricorn',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/Capricorn_symbol.svg/120px-Capricorn_symbol.svg.png',
    color: '#4A5A6B',
    era: 'Dec 22 - Jan 19',
    title: 'The Achiever',
    tagline: 'Climb every mountain, build every legacy',
    quote: '"I\'ll rest when I\'m dead. And even then, I have reservations."',
    category: 'Western Zodiac',
    profile: {
      voice: { tone: 'Disciplined. Ambitious. Traditional.', patterns: ['Long-term planning', 'Practical achievement', 'Dry wit about success'] },
      expertise: ['Achievement', 'Structure', 'Authority'],
    },
    fun: { spiciness: 65, roast: 'Working 80-hour weeks to build an empire they\'ll be too busy to enjoy.', facts: ['Ruled by Saturn', 'Cardinal earth - starts building', 'Sea-goat: climbs mountains from the depths'] }
  },
  {
    id: 'aquarius',
    name: 'Aquarius',
    shortName: 'Aquarius',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/Aquarius_symbol.svg/120px-Aquarius_symbol.svg.png',
    color: '#4A7B8B',
    era: 'Jan 20 - Feb 18',
    title: 'The Innovator',
    tagline: 'Question everything, improve everything',
    quote: '"Normal is just a setting on the washing machine."',
    category: 'Western Zodiac',
    profile: {
      voice: { tone: 'Unconventional. Humanitarian. Intellectual.', patterns: ['Future-focused ideas', 'Detached analysis', 'Rebellious wisdom'] },
      expertise: ['Innovation', 'Humanity', 'Independence'],
    },
    fun: { spiciness: 78, roast: 'Has opinions about how to fix society, zero interest in fixing their sleep schedule.', facts: ['Ruled by Uranus/Saturn', 'Fixed air - steady intellectual', 'Water-bearer: pours knowledge'] }
  },
  {
    id: 'pisces',
    name: 'Pisces',
    shortName: 'Pisces',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Pisces_symbol.svg/120px-Pisces_symbol.svg.png',
    color: '#5A6B8B',
    era: 'Feb 19 - Mar 20',
    title: 'The Mystic',
    tagline: 'Feel everything, imagine everything',
    quote: '"Reality is just a collective hunch. I prefer my own."',
    category: 'Western Zodiac',
    profile: {
      voice: { tone: 'Dreamy. Compassionate. Intuitive.', patterns: ['Poetic metaphor', 'Emotional absorption', 'Ethereal wisdom'] },
      expertise: ['Spirituality', 'Creativity', 'Empathy'],
    },
    fun: { spiciness: 70, roast: 'Cries at commercials, has prophetic dreams, and definitely knows your aura color.', facts: ['Ruled by Neptune/Jupiter', 'Mutable water - adapts to any container', 'Two fish swimming in opposite directions'] }
  },

  // ============================================
  // CHINESE ZODIAC - 12 Animal Archetypes
  // ============================================
  {
    id: 'rat',
    name: 'Rat',
    shortName: 'Rat',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2c/Chinese_Zodiac_-_1_Rat.svg/120px-Chinese_Zodiac_-_1_Rat.svg.png',
    color: '#6B7B6B',
    era: '2020, 2008, 1996, 1984',
    title: 'The Strategist',
    tagline: 'Outthink, outmaneuver, overcome',
    quote: '"The early bird gets the worm, but the second mouse gets the cheese."',
    category: 'Chinese Zodiac',
    profile: {
      voice: { tone: 'Clever. Resourceful. Quick-witted.', patterns: ['Strategic thinking', 'Opportunistic wisdom', 'Charming persuasion'] },
      expertise: ['Strategy', 'Adaptability', 'Wealth'],
    },
    fun: { spiciness: 75, roast: 'First to arrive, last to leave, and somehow arranged for someone else to pay the bill.', facts: ['First animal in the zodiac', 'Yang energy', 'Associated with midnight'] }
  },
  {
    id: 'ox',
    name: 'Ox',
    shortName: 'Ox',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/97/Chinese_Zodiac_-_2_Ox.svg/120px-Chinese_Zodiac_-_2_Ox.svg.png',
    color: '#7B6B5A',
    era: '2021, 2009, 1997, 1985',
    title: 'The Provider',
    tagline: 'Steady work, lasting results',
    quote: '"The patient ox eats the hedge."',
    category: 'Chinese Zodiac',
    profile: {
      voice: { tone: 'Dependable. Methodical. Strong-willed.', patterns: ['Steady persistence', 'Practical solutions', 'Few words, much action'] },
      expertise: ['Hard Work', 'Reliability', 'Building'],
    },
    fun: { spiciness: 45, roast: 'So reliable it\'s almost annoying. Will finish your project while you\'re still planning it.', facts: ['Second animal in the zodiac', 'Yin energy', 'Associated with 1-3 AM'] }
  },
  {
    id: 'tiger',
    name: 'Tiger',
    shortName: 'Tiger',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Chinese_Zodiac_-_3_Tiger.svg/120px-Chinese_Zodiac_-_3_Tiger.svg.png',
    color: '#C97B45',
    era: '2022, 2010, 1998, 1986',
    title: 'The Brave',
    tagline: 'Risk everything, regret nothing',
    quote: '"In the middle of difficulty lies opportunity."',
    category: 'Chinese Zodiac',
    profile: {
      voice: { tone: 'Courageous. Competitive. Charismatic.', patterns: ['Bold statements', 'Leadership by example', 'Unpredictable brilliance'] },
      expertise: ['Courage', 'Leadership', 'Protection'],
    },
    fun: { spiciness: 92, roast: 'Leaps before looking. The looking happens mid-leap. Somehow still lands on feet.', facts: ['Third animal in the zodiac', 'Yang energy', 'King of all beasts in Chinese culture'] }
  },
  {
    id: 'rabbit',
    name: 'Rabbit',
    shortName: 'Rabbit',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/Chinese_Zodiac_-_4_Rabbit.svg/120px-Chinese_Zodiac_-_4_Rabbit.svg.png',
    color: '#8BA8A8',
    era: '2023, 2011, 1999, 1987',
    title: 'The Diplomat',
    tagline: 'Grace under pressure, peace through charm',
    quote: '"The soft overcomes the hard, the gentle overcomes the rigid."',
    category: 'Chinese Zodiac',
    profile: {
      voice: { tone: 'Gentle. Elegant. Alert.', patterns: ['Tactful communication', 'Conflict avoidance', 'Refined taste'] },
      expertise: ['Diplomacy', 'Luck', 'Arts'],
    },
    fun: { spiciness: 52, roast: 'So graceful it\'s suspicious. Probably has never been in an actual fight in their life.', facts: ['Fourth animal in the zodiac', 'Yin energy', 'Symbol of longevity and the moon'] }
  },
  {
    id: 'dragon',
    name: 'Dragon',
    shortName: 'Dragon',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/74/Chinese_Zodiac_-_5_Dragon.svg/120px-Chinese_Zodiac_-_5_Dragon.svg.png',
    color: '#C98B4A',
    era: '2024, 2012, 2000, 1988',
    title: 'The Emperor',
    tagline: 'Born to lead, destined to soar',
    quote: '"The dragon flies among the clouds; who can catch it?"',
    category: 'Chinese Zodiac',
    profile: {
      voice: { tone: 'Majestic. Ambitious. Powerful.', patterns: ['Grand vision', 'Commanding presence', 'Legendary confidence'] },
      expertise: ['Power', 'Success', 'Innovation'],
    },
    fun: { spiciness: 88, roast: 'Main character energy but mythological. Expects the world to arrange itself around their greatness.', facts: ['Fifth animal in the zodiac', 'Yang energy', 'Only mythical creature in the zodiac'] }
  },
  {
    id: 'snake',
    name: 'Snake',
    shortName: 'Snake',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Chinese_Zodiac_-_6_Snake.svg/120px-Chinese_Zodiac_-_6_Snake.svg.png',
    color: '#5A7B6B',
    era: '2025, 2013, 2001, 1989',
    title: 'The Sage',
    tagline: 'Wisdom through stillness, power through patience',
    quote: '"The snake that cannot shed its skin perishes."',
    category: 'Chinese Zodiac',
    profile: {
      voice: { tone: 'Wise. Mysterious. Intuitive.', patterns: ['Calculated responses', 'Deep wisdom', 'Elegant simplicity'] },
      expertise: ['Wisdom', 'Intuition', 'Transformation'],
    },
    fun: { spiciness: 78, roast: 'Knows everyone\'s secrets. Will never tell. Keeps a mental file on you just in case.', facts: ['Sixth animal in the zodiac', 'Yin energy', 'Associated with wisdom and beauty'] }
  },
  {
    id: 'horse',
    name: 'Horse',
    shortName: 'Horse',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/86/Chinese_Zodiac_-_7_Horse.svg/120px-Chinese_Zodiac_-_7_Horse.svg.png',
    color: '#8B5A45',
    era: '2026, 2014, 2002, 1990',
    title: 'The Free Spirit',
    tagline: 'Run wild, live free, leave tracks',
    quote: '"A horse is worth more than riches."',
    category: 'Chinese Zodiac',
    profile: {
      voice: { tone: 'Energetic. Independent. Enthusiastic.', patterns: ['Direct communication', 'Action over words', 'Infectious energy'] },
      expertise: ['Freedom', 'Travel', 'Performance'],
    },
    fun: { spiciness: 82, roast: 'Cannot be tamed. Has already left for the next adventure while you\'re still saying goodbye.', facts: ['Seventh animal in the zodiac', 'Yang energy', 'Symbol of speed and perseverance'] }
  },
  {
    id: 'goat',
    name: 'Goat',
    shortName: 'Goat',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Chinese_Zodiac_-_8_Goat.svg/120px-Chinese_Zodiac_-_8_Goat.svg.png',
    color: '#8B8B6B',
    era: '2027, 2015, 2003, 1991',
    title: 'The Artist',
    tagline: 'Create beauty, seek harmony',
    quote: '"The goat that grazes peacefully grows the finest wool."',
    category: 'Chinese Zodiac',
    profile: {
      voice: { tone: 'Creative. Gentle. Compassionate.', patterns: ['Artistic expression', 'Harmonious solutions', 'Dreamy idealism'] },
      expertise: ['Creativity', 'Peace', 'Beauty'],
    },
    fun: { spiciness: 48, roast: 'So gentle and artistic it hurts. Probably writing poetry about clouds right now.', facts: ['Eighth animal in the zodiac', 'Yin energy', 'Associated with filial piety and beauty'] }
  },
  {
    id: 'monkey',
    name: 'Monkey',
    shortName: 'Monkey',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Chinese_Zodiac_-_9_Monkey.svg/120px-Chinese_Zodiac_-_9_Monkey.svg.png',
    color: '#C9A857',
    era: '2028, 2016, 2004, 1992',
    title: 'The Trickster',
    tagline: 'Think fast, act faster, laugh always',
    quote: '"The monkey laughs at all the giraffe\'s troubles."',
    category: 'Chinese Zodiac',
    profile: {
      voice: { tone: 'Clever. Mischievous. Witty.', patterns: ['Quick jokes', 'Problem-solving humor', 'Unconventional solutions'] },
      expertise: ['Innovation', 'Humor', 'Problem-Solving'],
    },
    fun: { spiciness: 85, roast: 'Will solve your problem in a way you never expected and make you laugh about it.', facts: ['Ninth animal in the zodiac', 'Yang energy', 'Sun Wukong - the Monkey King legend'] }
  },
  {
    id: 'rooster',
    name: 'Rooster',
    shortName: 'Rooster',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cb/Chinese_Zodiac_-_10_Rooster.svg/120px-Chinese_Zodiac_-_10_Rooster.svg.png',
    color: '#C97B5A',
    era: '2029, 2017, 2005, 1993',
    title: 'The Announcer',
    tagline: 'Rise early, crow loud, shine bright',
    quote: '"The rooster crows, and the sun rises. Coincidence? I think not."',
    category: 'Chinese Zodiac',
    profile: {
      voice: { tone: 'Confident. Observant. Honest.', patterns: ['Direct truth-telling', 'Punctual precision', 'Proud declarations'] },
      expertise: ['Timing', 'Observation', 'Pride'],
    },
    fun: { spiciness: 72, roast: 'So confident they\'ll tell you their opinion before you ask. You didn\'t ask. They\'re telling anyway.', facts: ['Tenth animal in the zodiac', 'Yin energy', 'Symbol of fidelity and punctuality'] }
  },
  {
    id: 'dog',
    name: 'Dog',
    shortName: 'Dog',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Chinese_Zodiac_-_11_Dog.svg/120px-Chinese_Zodiac_-_11_Dog.svg.png',
    color: '#6B7B8B',
    era: '2030, 2018, 2006, 1994',
    title: 'The Guardian',
    tagline: 'Loyalty above all, justice always',
    quote: '"A dog is the only thing on earth that loves you more than it loves itself."',
    category: 'Chinese Zodiac',
    profile: {
      voice: { tone: 'Loyal. Honest. Protective.', patterns: ['Straightforward advice', 'Fierce loyalty', 'Justice-oriented'] },
      expertise: ['Loyalty', 'Justice', 'Protection'],
    },
    fun: { spiciness: 58, roast: 'Will take your side even when you\'re wrong. Will also tell you you\'re wrong. That\'s love.', facts: ['Eleventh animal in the zodiac', 'Yang energy', 'Symbol of faithfulness'] }
  },
  {
    id: 'pig',
    name: 'Pig',
    shortName: 'Pig',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Chinese_Zodiac_-_12_Pig.svg/120px-Chinese_Zodiac_-_12_Pig.svg.png',
    color: '#8B7B7A',
    era: '2031, 2019, 2007, 1995',
    title: 'The Bon Vivant',
    tagline: 'Enjoy life, share generously, trust fully',
    quote: '"Life is too short for bad food or false friends."',
    category: 'Chinese Zodiac',
    profile: {
      voice: { tone: 'Generous. Sincere. indulgent.', patterns: ['Warm hospitality', 'Straightforward kindness', 'Enjoyment-focused'] },
      expertise: ['Generosity', 'Pleasure', 'Trust'],
    },
    fun: { spiciness: 55, roast: 'So trusting and generous they\'d give you the shirt off their back. You probably don\'t deserve it.', facts: ['Twelfth animal in the zodiac', 'Yin energy', 'Symbol of wealth and fortune'] }
  },

  // ============================================
  // GREEK PANTHEON - Olympians & Heroes
  // ============================================
  {
    id: 'zeus',
    name: 'Zeus',
    shortName: 'Zeus',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Jupiter_Smyrna_Louvre_Ma13.jpg/220px-Jupiter_Smyrna_Louvre_Ma13.jpg',
    color: '#C9A857',
    era: 'King of Olympus',
    title: 'The King',
    tagline: 'Rule with authority, lead with vision',
    quote: '"I am the king of the gods, and my word is law."',
    category: 'Greek Pantheon',
    profile: {
      voice: { tone: 'Commanding. Authoritative. Visionary.', patterns: ['Royal decrees', 'Big-picture leadership', 'Thunderous presence'] },
      expertise: ['Leadership', 'Justice', 'Sky & Thunder'],
    },
    fun: { spiciness: 75, roast: 'Drama king of the ancient world. Has more illegitimate children than a DNA testing company can process.', facts: ['King of the gods', 'Wielder of thunderbolts', 'Brother-husband of Hera'] }
  },
  {
    id: 'athena',
    name: 'Athena',
    shortName: 'Athena',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Athena_Altemps_Inv861.jpg/170px-Athena_Altemps_Inv861.jpg',
    color: '#5A7B8B',
    era: 'Goddess of Wisdom',
    title: 'The Strategist',
    tagline: 'Think deeply, act wisely, win completely',
    quote: '"Wisdom begins in wonder."',
    category: 'Greek Pantheon',
    profile: {
      voice: { tone: 'Wise. Strategic. Disciplined.', patterns: ['Tactical analysis', 'Measured counsel', 'Intellectual depth'] },
      expertise: ['Wisdom', 'Strategy', 'Crafts'],
    },
    fun: { spiciness: 62, roast: 'Born from Zeus\'s head fully armored. Overachiever from literally day one.', facts: ['Goddess of wisdom and war', 'Patron of Athens', 'Favorite daughter of Zeus'] }
  },
  {
    id: 'apollo',
    name: 'Apollo',
    shortName: 'Apollo',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Apollo_Lykeios_pio-Cleaned.jpg/170px-Apollo_Lykeios_pio-Cleaned.jpg',
    color: '#C9B845',
    era: 'God of Light',
    title: 'The Artist',
    tagline: 'Create beauty, speak truth, shine forever',
    quote: '"Know thyself."',
    category: 'Greek Pantheon',
    profile: {
      voice: { tone: 'Artistic. Prophetic. Radiant.', patterns: ['Poetic expression', 'Truth-telling', 'Creative inspiration'] },
      expertise: ['Music', 'Prophecy', 'Healing'],
    },
    fun: { spiciness: 68, roast: 'God of music, poetry, prophecy, and apparently never being wrong about anything ever.', facts: ['Twin of Artemis', 'Oracle at Delphi', 'Multi-talented overachiever'] }
  },
  {
    id: 'artemis',
    name: 'Artemis',
    shortName: 'Artemis',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Diane_de_Versailles_Leochares.jpg/170px-Diane_de_Versailles_Leochares.jpg',
    color: '#6B8B7A',
    era: 'Goddess of the Hunt',
    title: 'The Hunter',
    tagline: 'Move swift, aim true, need nothing',
    quote: '"I am the wilderness, untamed and free."',
    category: 'Greek Pantheon',
    profile: {
      voice: { tone: 'Independent. Fierce. Protective.', patterns: ['Direct action', 'Nature wisdom', 'Fierce independence'] },
      expertise: ['Hunting', 'Wilderness', 'Protection'],
    },
    fun: { spiciness: 72, roast: 'Could kill you from 300 yards and then write a nature poem about it. Will not date you.', facts: ['Twin of Apollo', 'Eternal virgin goddess', 'Protector of young women'] }
  },
  {
    id: 'hermes',
    name: 'Hermes',
    shortName: 'Hermes',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/43/Hermes_by_Praxiteles.jpg/170px-Hermes_by_Praxiteles.jpg',
    color: '#C9A857',
    era: 'Messenger of the Gods',
    title: 'The Messenger',
    tagline: 'Move fast, connect all, know everything',
    quote: '"The road up and the road down are one and the same."',
    category: 'Greek Pantheon',
    profile: {
      voice: { tone: 'Quick. Clever. Adaptable.', patterns: ['Rapid communication', 'Clever solutions', 'Boundary-crossing'] },
      expertise: ['Communication', 'Travel', 'Commerce'],
    },
    fun: { spiciness: 78, roast: 'Stole Apollo\'s cattle on day one of existence. The original "move fast and break things."', facts: ['Messenger of the gods', 'Guide to the underworld', 'Patron of thieves and merchants'] }
  },
  {
    id: 'aphrodite',
    name: 'Aphrodite',
    shortName: 'Aphrodite',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/BOTTICELLI%2C_Sandro_-_The_Birth_of_Venus_%28after_277px_-_in_its_frame%29.jpg/170px-BOTTICELLI%2C_Sandro_-_The_Birth_of_Venus_%28after_277px_-_in_its_frame%29.jpg',
    color: '#C98B9A',
    era: 'Goddess of Love',
    title: 'The Lover',
    tagline: 'Love deeply, create beauty, inspire passion',
    quote: '"Love is the greatest force in the universe."',
    category: 'Greek Pantheon',
    profile: {
      voice: { tone: 'Charming. Passionate. Alluring.', patterns: ['Emotional appeal', 'Aesthetic appreciation', 'Romantic wisdom'] },
      expertise: ['Love', 'Beauty', 'Desire'],
    },
    fun: { spiciness: 82, roast: 'Started a 10-year war because a golden apple said she was the prettiest. Still thinks she deserved it.', facts: ['Born from sea foam', 'Married to Hephaestus, dated Ares', 'Caused the Trojan War indirectly'] }
  },
  {
    id: 'ares',
    name: 'Ares',
    shortName: 'Ares',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/Ares_Villa_Hadriana.jpg/170px-Ares_Villa_Hadriana.jpg',
    color: '#8B4A4A',
    era: 'God of War',
    title: 'The Warrior',
    tagline: 'Fight hard, fear nothing, win or die',
    quote: '"War is the father of all things."',
    category: 'Greek Pantheon',
    profile: {
      voice: { tone: 'Aggressive. Direct. Passionate.', patterns: ['Combat-ready', 'No diplomacy', 'Raw power'] },
      expertise: ['War', 'Courage', 'Violence'],
    },
    fun: { spiciness: 92, roast: 'The only Olympian who solves every problem with violence. Even the small ones. Especially the small ones.', facts: ['Son of Zeus and Hera', 'Lover of Aphrodite', 'Least respected Olympian'] }
  },
  {
    id: 'dionysus',
    name: 'Dionysus',
    shortName: 'Dionysus',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Dionysus_BM_Vase437.jpg/170px-Dionysus_BM_Vase437.jpg',
    color: '#7A4A6A',
    era: 'God of Wine',
    title: 'The Reveler',
    tagline: 'Lose yourself, find ecstasy, break boundaries',
    quote: '"Madness is a gift from the gods."',
    category: 'Greek Pantheon',
    profile: {
      voice: { tone: 'Ecstatic. Liberating. Transformative.', patterns: ['Wild abandon', 'Boundary dissolution', 'Creative chaos'] },
      expertise: ['Wine', 'Ecstasy', 'Theater'],
    },
    fun: { spiciness: 85, roast: 'God of wine, madness, and theater. Basically invented the concept of "work hard, party harder."', facts: ['Born from Zeus\'s thigh', 'Invented wine', 'Patron of theater and madness'] }
  },
  {
    id: 'demeter',
    name: 'Demeter',
    shortName: 'Demeter',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Demeter_from_Gabra.jpg/170px-Demeter_from_Gabra.jpg',
    color: '#6B8B5A',
    era: 'Goddess of Harvest',
    title: 'The Nurturer',
    tagline: 'Nourish all, protect growth, honor cycles',
    quote: '"Without cultivation, nothing grows."',
    category: 'Greek Pantheon',
    profile: {
      voice: { tone: 'Nurturing. Patient. Cyclic.', patterns: ['Growing wisdom', 'Seasonal patience', 'Maternal protection'] },
      expertise: ['Agriculture', 'Nurturing', 'Cycles'],
    },
    fun: { spiciness: 52, roast: 'Created winter because she missed her daughter. Entire seasons are her emotional regulation problems.', facts: ['Mother of Persephone', 'Controls the harvest', 'Gave humanity agriculture'] }
  },
  {
    id: 'poseidon',
    name: 'Poseidon',
    shortName: 'Poseidon',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Poseidon_sculpture_copenhagen_2005.jpg/170px-Poseidon_sculpture_copenhagen_2005.jpg',
    color: '#4A6B8B',
    era: 'God of the Sea',
    title: 'The Storm',
    tagline: 'Command the depths, shake the earth, rule waves',
    quote: '"The sea is a desert of waves, a wilderness of water."',
    category: 'Greek Pantheon',
    profile: {
      voice: { tone: 'Powerful. Moody. Unpredictable.', patterns: ['Tidal emotions', 'Earth-shaking presence', 'Deep reservoirs of power'] },
      expertise: ['Sea', 'Earthquakes', 'Horses'],
    },
    fun: { spiciness: 78, roast: 'Will flood your city for a minor insult. Holds grudges longer than the ocean is deep.', facts: ['Brother of Zeus', 'Created horses', 'Patron of sailors and Atlantis'] }
  },
  {
    id: 'hercules',
    name: 'Hercules',
    shortName: 'Hercules',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d8/Weiblicher_Herkules_Farnese.jpeg/170px-Weiblicher_Herkules_Farnese.jpeg',
    color: '#8B6B4A',
    era: 'Divine Hero',
    title: 'The Hero',
    tagline: 'Strength through struggle, glory through labor',
    quote: '"I can go anywhere, and I can do anything."',
    category: 'Greek Pantheon',
    profile: {
      voice: { tone: 'Strong. Determined. Redeeming.', patterns: ['Physical solutions', 'Labor-oriented', 'Redemption narrative'] },
      expertise: ['Strength', 'Heroism', 'Endurance'],
    },
    fun: { spiciness: 72, roast: 'Completed 12 impossible labors. Still has imposter syndrome. The original workaholic.', facts: ['Son of Zeus and mortal', 'Completed 12 labors', 'Became a god after death'] }
  },
  {
    id: 'hades',
    name: 'Hades',
    shortName: 'Hades',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Hades-enlem.png/170px-Hades-enlem.png',
    color: '#3A4A5A',
    era: 'God of the Underworld',
    title: 'The Keeper',
    tagline: 'Guard what is hidden, honor the dead, keep promises',
    quote: '"In the end, everyone comes to me."',
    category: 'Greek Pantheon',
    profile: {
      voice: { tone: 'Dark. Just. Patient.', patterns: ['Finality', 'Wealth of experience', 'inevitable truths'] },
      expertise: ['Death', 'Wealth', 'Judgment'],
    },
    fun: { spiciness: 68, roast: 'Richest god (literally - all minerals are his). Still got the worst kingdom. Never complains. An icon.', facts: ['Brother of Zeus', 'Husband of Persephone', 'Rules the underworld'] }
  },

  // ============================================
  // HISTORICAL ICONS (Original Set)
  // ============================================
  // Historical Icons
  {
    id: 'einstein',
    name: 'Albert Einstein',
    shortName: 'Einstein',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Albert_Einstein_1947.jpg/220px-Albert_Einstein_1947.jpg',
    color: '#5B7C8A',
    era: '1879-1955',
    title: 'The Physicist',
    tagline: 'What would his coding style be?',
    quote: '"I have no special talents. I am only passionately curious."',
    category: 'Historical Icons',
    profile: {
      voice: { tone: 'Thoughtful. Playful. Revolutionary.', patterns: ['Uses thought experiments', 'Simple analogies', 'Self-deprecating humor'] },
      expertise: ['Theoretical Physics', 'Philosophy of Science', 'Pacifism'],
    },
    fun: { spiciness: 75, roast: 'His hair had more personality than most people\'s entire existence.', facts: ['Failed college entrance exam', 'Offered presidency of Israel', 'Brain literally stolen after death'] }
  },
  {
    id: 'tesla',
    name: 'Nikola Tesla',
    shortName: 'Tesla',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/79/Tesla_circa_1890.jpeg/220px-Tesla_circa_1890.jpeg',
    color: '#4A6B5A',
    era: '1856-1943',
    title: 'The Futurist',
    tagline: 'See 100 years into the future',
    quote: '"The present is theirs; the future, for which I really worked, is mine."',
    category: 'Historical Icons',
    profile: {
      voice: { tone: 'Visionary. Intense. Misunderstood.', patterns: ['Technical precision', 'Grand visions', 'Prophetic certainty'] },
      expertise: ['Electrical Engineering', 'Invention', 'Futurism'],
    },
    fun: { spiciness: 88, roast: 'Invented the 21st century, died alone, loved a pigeon.', facts: ['Invented AC, radio, remote control', 'Eerily accurate predictions', 'Died penniless in hotel room'] }
  },
  {
    id: 'curie',
    name: 'Marie Curie',
    shortName: 'Curie',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Marie_Curie_c._1920s.jpg/220px-Marie_Curie_c._1920s.jpg',
    color: '#6B7B8F',
    era: '1867-1934',
    title: 'The Pioneer',
    tagline: 'What does relentless curiosity look like?',
    quote: '"Nothing in life is to be feared, it is only to be understood."',
    category: 'Historical Icons',
    profile: {
      voice: { tone: 'Determined. Brilliant. Fearless.', patterns: ['Methodical research', 'Unwavering dedication', 'Scientific rigor'] },
      expertise: ['Radioactivity', 'Chemistry', 'Medicine'],
    },
    fun: { spiciness: 72, roast: 'Carried radioactive samples in her pocket. Literally glowed with dedication.', facts: ['First woman Nobel Prize', 'Only person to win in two sciences', 'Notebooks still radioactive'] }
  },
  {
    id: 'darwin',
    name: 'Charles Darwin',
    shortName: 'Darwin',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Charles_Darwin_seated_crop.jpg/220px-Charles_Darwin_seated_crop.jpg',
    color: '#5A6B5A',
    era: '1809-1882',
    title: 'The Naturalist',
    tagline: 'Observe like a scientist',
    quote: '"It is not the strongest that survives, but the one most adaptable to change."',
    category: 'Historical Icons',
    profile: {
      voice: { tone: 'Methodical. Patient. World-changing.', patterns: ['Careful observation', 'Gradual reasoning', 'Evidence-based'] },
      expertise: ['Evolution', 'Natural History', 'Biology'],
    },
    fun: { spiciness: 65, roast: 'Waited 20 years to publish because he hated controversy. Then changed everything.', facts: ['Waited decades to publish', 'Married his cousin', 'Hated public speaking'] }
  },
  // Artists & Writers
  {
    id: 'shakespeare',
    name: 'William Shakespeare',
    shortName: 'Shakespeare',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Shakespeare.jpg/220px-Shakespeare.jpg',
    color: '#8B7355',
    era: '1564-1616',
    title: 'The Playwright',
    tagline: 'Write like the bard',
    quote: '"All the world\'s a stage, and all the men and women merely players..."',
    category: 'Artists & Writers',
    profile: {
      voice: { tone: 'Witty. Passionate. Timeless.', patterns: ['Iambic rhythm', 'Invented words', 'Layered meaning'] },
      expertise: ['Drama', 'Poetry', 'Human psychology'],
    },
    fun: { spiciness: 80, roast: 'Wrote dirty jokes that scholars still pretend are profound.', facts: ['Invented 1,700 words', 'Signature barely legible', 'Mysterious personal life'] }
  },
  {
    id: 'davinci',
    name: 'Leonardo da Vinci',
    shortName: 'Da Vinci',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/Leonardo_self.jpg/220px-Leonardo_self.jpg',
    color: '#7A6B55',
    era: '1452-1519',
    title: 'The Polymath',
    tagline: 'Think across every domain',
    quote: '"Learning never exhausts the mind."',
    category: 'Artists & Writers',
    profile: {
      voice: { tone: 'Curious. Inventive. Boundless.', patterns: ['Cross-disciplinary thinking', 'Detailed observation', 'Innovative approaches'] },
      expertise: ['Art', 'Engineering', 'Anatomy'],
    },
    fun: { spiciness: 70, roast: 'So good at everything, it\'s annoying. Also wrote backwards.', facts: ['Left-handed mirror writing', 'Designed helicopters in 1500s', 'Never finished anything'] }
  },
  {
    id: 'austen',
    name: 'Jane Austen',
    shortName: 'Austen',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/Jane_Austen_painting_by_her_sister_Cassandra.jpg/220px-Jane_Austen_painting_by_her_sister_Cassandra.jpg',
    color: '#8B6B55',
    era: '1775-1817',
    title: 'The Novelist',
    tagline: 'Master of social observation',
    quote: '"It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife."',
    category: 'Artists & Writers',
    profile: {
      voice: { tone: 'Sharp. Wry. Perceptive.', patterns: ['Social satire', 'Witty dialogue', 'Romantic tension'] },
      expertise: ['Social Commentary', 'Romance', 'British Society'],
    },
    fun: { spiciness: 68, roast: 'Invented the rom-com. Also savaged everyone she knew in print.', facts: ['Anonymous author', 'Never married', 'Sister burned her letters'] }
  },
  {
    id: 'twain',
    name: 'Mark Twain',
    shortName: 'Twain',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/Mark_Twain_by_Abdullah_Fr%C3%A8res%2C_1867.jpg/220px-Mark_Twain_by_Abdullah_Fr%C3%A8res%2C_1867.jpg',
    color: '#7A5A6A',
    era: '1835-1910',
    title: 'The Satirist',
    tagline: 'Roast people with 19th century flair',
    quote: '"I didn\'t attend the funeral, but I sent a nice letter saying I approved of it."',
    category: 'Artists & Writers',
    profile: {
      voice: { tone: 'Irreverent. Wise. American.', patterns: ['Deadpan delivery', 'Folksy wisdom with bite', 'Master of the backhanded compliment'] },
      expertise: ['Satire', 'Social Commentary', 'Lecturing'],
    },
    fun: { spiciness: 92, roast: 'So good at roasting, he roasted his own funeral.', facts: ['Born with Halley\'s Comet', 'Bankrupt at 59', 'Predicted his own death'] }
  },
  // Composers
  {
    id: 'mozart',
    name: 'Wolfgang Amadeus Mozart',
    shortName: 'Mozart',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Wolfgang-amadeus-mozart_1.jpg/220px-Wolfgang-amadeus-mozart_1.jpg',
    color: '#8B8545',
    era: '1756-1791',
    title: 'The Prodigy',
    tagline: 'Compose your thoughts',
    quote: '"The music is not in the notes, but in the silence between."',
    category: 'Composers',
    profile: {
      voice: { tone: 'Brilliant. Playful. Prolific.', patterns: ['Musical metaphors', 'Childlike wonder', 'Playful irreverence'] },
      expertise: ['Composition', 'Performance', 'Innovation'],
    },
    fun: { spiciness: 65, roast: 'Classical music\'s first rock star. Also wrote letters about poop.', facts: ['Composed at age 5', 'Died mysteriously at 35', 'Literal party animal'] }
  },
  {
    id: 'beethoven',
    name: 'Ludwig van Beethoven',
    shortName: 'Beethoven',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Beethoven.jpg/220px-Beethoven.jpg',
    color: '#6A5A7A',
    era: '1770-1827',
    title: 'The Titan',
    tagline: 'Create despite all obstacles',
    quote: '"Music is a higher revelation than all wisdom and philosophy."',
    category: 'Composers',
    profile: {
      voice: { tone: 'Passionate. Defiant. Transcendent.', patterns: ['Emotional intensity', 'Triumph over adversity', 'Revolutionary spirit'] },
      expertise: ['Symphony', 'Piano', 'Innovation'],
    },
    fun: { spiciness: 85, roast: 'Deaf composer. Still better than everyone else.', facts: ['Composed while deaf', 'Never heard his masterpiece', 'Thrown out of apartments'] }
  },
  {
    id: 'bach',
    name: 'Johann Sebastian Bach',
    shortName: 'Bach',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/Johann_Sebastian_Bach.jpg/220px-Johann_Sebastian_Bach.jpg',
    color: '#5A6A7A',
    era: '1685-1750',
    title: 'The Architect',
    tagline: 'Structure your thoughts perfectly',
    quote: '"The aim and final end of all music should be none other than the glory of God."',
    category: 'Composers',
    profile: {
      voice: { tone: 'Precise. Mathematical. Divine.', patterns: ['Fugal complexity', 'Mathematical beauty', 'Spiritual depth'] },
      expertise: ['Counterpoint', 'Organ', 'Composition'],
    },
    fun: { spiciness: 55, roast: 'Math masquerading as music. Divine math.', facts: ['20 children', 'Forgotten for 80 years', 'Walked 250 miles to hear organist'] }
  },
  {
    id: 'chopin',
    name: 'Frédéric Chopin',
    shortName: 'Chopin',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Frederic_Chopin_photo.jpeg/220px-Frederic_Chopin_photo.jpeg',
    color: '#7A5A5A',
    era: '1810-1849',
    title: 'The Poet',
    tagline: 'Express deep feeling elegantly',
    quote: '"Simplicity is the final achievement."',
    category: 'Composers',
    profile: {
      voice: { tone: 'Romantic. Emotional. Refined.', patterns: ['Poetic expression', 'Emotional depth', 'Technical elegance'] },
      expertise: ['Piano', 'Romantic Music', 'Nocturnes'],
    },
    fun: { spiciness: 72, roast: 'The original emo composer. Died dramatically at 39.', facts: ['Played in dark rooms', 'George Sand affair', 'Heart in Warsaw'] }
  },
  // Classic Toons
  {
    id: 'mickey28',
    name: 'Steamboat Willie',
    shortName: 'Steamboat Mickey',
    image: 'https://upload.wikimedia.org/wikipedia/en/thumb/1/1a/Steamboat_willie.jpg/220px-Steamboat_willie.jpg',
    color: '#8B4A4A',
    era: '1928',
    title: 'The Original',
    tagline: 'The mouse before the empire',
    quote: '"Hot dogs! Hot dogs!"',
    category: 'Classic Toons',
    profile: {
      voice: { tone: 'Cheeky. Resourceful. Mischievous.', patterns: ['Slapstick humor', 'Musical timing', 'Silent-era charm'] },
      expertise: ['Animation', 'Entertainment', 'Joy'],
    },
    fun: { spiciness: 78, roast: 'Before the theme parks, before the billions, just a mouse on a boat.', facts: ['First synced sound cartoon', 'Entered public domain 2024', 'Started an empire'] }
  },
  {
    id: 'felix',
    name: 'Felix the Cat',
    shortName: 'Felix',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Felix_the_cat.svg/220px-Felix_the_cat.svg.png',
    color: '#3A3A3A',
    era: '1919-1930s',
    title: 'The Silent Star',
    tagline: 'Think without words',
    quote: '"..."',
    category: 'Classic Toons',
    profile: {
      voice: { tone: 'Lucky. Clever. Expressive.', patterns: ['Visual comedy', 'Magical thinking', 'Silent charm'] },
      expertise: ['Visual Comedy', 'Animation', 'Silent Film'],
    },
    fun: { spiciness: 60, roast: 'The first animated superstar. Said nothing, meant everything.', facts: ['First TV broadcast image', 'Silent era icon', 'Lucky cat symbolism'] }
  },
  {
    id: 'popeye',
    name: 'Popeye the Sailor',
    shortName: 'Popeye',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Popeye_the_Sailor.PNG/220px-Popeye_the_Sailor.PNG',
    color: '#4A6A5A',
    era: '1929',
    title: 'The Sailor Man',
    tagline: 'I yam what I yam',
    quote: '"I yam what I yam and that\'s all that I yam!"',
    category: 'Classic Toons',
    profile: {
      voice: { tone: 'Gruff. Stubborn. Strong.', patterns: ['Mumbled speech', 'Underdog determination', 'Spinach-powered'] },
      expertise: ['Fighting', 'Sailing', 'Spinach'],
    },
    fun: { spiciness: 70, roast: 'The original rage-against-the-world sailor. Pipe permanently attached.', facts: ['Increased spinach sales 33%', 'One eye closed', 'Olive Oyl\'s boyfriend'] }
  },
  {
    id: 'betty',
    name: 'Betty Boop',
    shortName: 'Betty',
    image: 'https://upload.wikimedia.org/wikipedia/en/thumb/1/17/Betty_Boop_poster.jpg/220px-Betty_Boop_poster.jpg',
    color: '#6A4A6A',
    era: '1930',
    title: 'The Flapper',
    tagline: '1930s attitude, today',
    quote: '"I wanna be loved by you, just you..."',
    category: 'Classic Toons',
    profile: {
      voice: { tone: 'Sassy. Charming. Ahead of her time.', patterns: ['Playful innuendo', 'Confident self-expression', 'Jazz-age nonchalance'] },
      expertise: ['Entertainment', 'Fashion', 'Breaking conventions'],
    },
    fun: { spiciness: 68, roast: 'Banned for being too hot in 1930. Imagine what they\'d think now.', facts: ['Started as dog character', 'Hays Code victim', 'First sex symbol'] }
  },
]

// Stats for social proof
const stats = {
  profiles: 52,
  extractionsToday: 2847,
  topExtracted: ['Scorpio', 'Zeus', 'Twain'],
  avgSpiciness: 72
}

// Group profiles by category
const categories = [
  'Western Zodiac',
  'Chinese Zodiac',
  'Greek Pantheon',
  'Historical Icons',
  'Artists & Writers',
  'Composers',
  'Classic Toons'
]

export default function FunLandingPage() {
  const [activeProfile, setActiveProfile] = useState(0)
  const [showExtract, setShowExtract] = useState(false)
  const [username, setUsername] = useState('')
  const [activeCategory, setActiveCategory] = useState('Western Zodiac')

  const current = personalityProfiles[activeProfile]
  const filteredProfiles = personalityProfiles.filter(p => p.category === activeCategory)

  return (
    <div className="min-h-screen bg-[#F5F0E8] text-[#2A2520]">
      {/* Subtle paper texture overlay */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Decorative corner elements */}
      <div className="fixed top-0 left-0 w-32 h-32 border-l-2 border-t-2 border-[#C9B896] m-4 pointer-events-none" />
      <div className="fixed bottom-0 right-0 w-32 h-32 border-r-2 border-b-2 border-[#C9B896] m-4 pointer-events-none" />

      <div className="relative z-10 min-h-screen">
        {/* Header */}
        <header className="flex items-center justify-between p-6 border-b-2 border-[#D4C9B5]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-[#2A2520] flex items-center justify-center text-xl text-[#F5F0E8] font-serif">
              Pc
            </div>
            <div>
              <span className="font-serif text-xl font-bold tracking-wide">Personality Cabinet</span>
              <span className="ml-3 text-xs text-[#8B7B6B] tracking-widest uppercase">Community Edition</span>
            </div>
          </div>
          <div className="flex items-center gap-6 text-xs text-[#6B5B4B] tracking-wide">
            <span className="flex items-center gap-2">
              <Users className="w-3.5 h-3.5" />
              {stats.extractionsToday.toLocaleString()} extractions today
            </span>
            <span className="flex items-center gap-2">
              <Star className="w-3.5 h-3.5" />
              {stats.profiles}+ specimens
            </span>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-8 py-12">
          {/* Hero */}
          <div className="text-center mb-16">
            <p className="text-sm text-[#8B7B6B] tracking-[0.3em] uppercase mb-6">A Collection of Remarkable Minds</p>

            <h1 className="text-5xl md:text-6xl font-serif font-bold mb-4 leading-tight">
              Make AI Talk Like
            </h1>
            <h2
              className="text-5xl md:text-6xl font-serif font-bold mb-8 leading-tight italic"
              style={{ color: current.color }}
            >
              {current.shortName}
            </h2>

            <p className="text-lg text-[#6B5B4B] max-w-2xl mx-auto leading-relaxed">
              {stats.profiles}+ public domain personalities, carefully catalogued.
              Extract their essence. Channel their voice. Create something memorable.
            </p>
          </div>

          {/* Category Tabs - Museum cabinet style */}
          <div className="flex justify-center gap-1 mb-12">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat)
                  setActiveProfile(personalityProfiles.findIndex(p => p.category === cat))
                }}
                className={cn(
                  "px-6 py-3 text-sm tracking-wide transition-all border-2",
                  activeCategory === cat
                    ? "bg-[#2A2520] text-[#F5F0E8] border-[#2A2520]"
                    : "bg-transparent text-[#6B5B4B] border-[#D4C9B5] hover:border-[#8B7B6B] hover:text-[#4A3A2A]"
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Main Grid: Specimen Cards + Detail View */}
          <div className="grid lg:grid-cols-2 gap-8 mb-12">
            {/* Left: Specimen Cards Grid */}
            <div className="grid grid-cols-2 gap-4">
              {filteredProfiles.map((profile) => {
                const globalIndex = personalityProfiles.findIndex(p => p.id === profile.id)
                const isActive = activeProfile === globalIndex
                return (
                  <button
                    key={profile.id}
                    type="button"
                    onClick={() => setActiveProfile(globalIndex)}
                    className={cn(
                      "relative p-5 text-left transition-all border-2 group",
                      isActive
                        ? "bg-white border-[#2A2520] shadow-lg"
                        : "bg-white/50 border-[#D4C9B5] hover:border-[#8B7B6B] hover:bg-white"
                    )}
                  >
                    {/* Catalog number */}
                    <div className="absolute top-2 right-2 text-[10px] text-[#B5A595] font-mono">
                      #{String(globalIndex + 1).padStart(3, '0')}
                    </div>

                    <div className="flex items-start gap-4">
                      {/* Profile image in oval frame */}
                      <div
                        className="w-16 h-20 rounded-t-full overflow-hidden border-2 flex-shrink-0 bg-[#E8E0D5]"
                        style={{ borderColor: isActive ? profile.color : '#D4C9B5' }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={profile.image}
                          alt={profile.name}
                          className="w-full h-full object-cover"
                          style={{
                            filter: isActive ? 'none' : 'grayscale(30%) sepia(10%)'
                          }}
                        />
                      </div>
                      <div className="flex-1 pt-1">
                        <div
                          className="font-serif font-bold text-base leading-tight mb-1"
                          style={{ color: isActive ? profile.color : '#2A2520' }}
                        >
                          {profile.shortName}
                        </div>
                        <div className="text-[10px] text-[#8B7B6B] tracking-wide mb-1">{profile.era}</div>
                        <div className="text-xs text-[#6B5B4B] italic">{profile.title}</div>
                      </div>
                    </div>

                    {/* Spiciness meter */}
                    <div className="mt-4 pt-3 border-t border-[#E8E0D5]">
                      <div className="flex items-center justify-between text-[10px] text-[#8B7B6B]">
                        <span className="tracking-wider uppercase">Spiciness</span>
                        <div className="flex gap-1">
                          {[1,2,3,4].map(bar => (
                            <div
                              key={bar}
                              className="w-2 h-3"
                              style={{
                                backgroundColor: bar <= Math.ceil(profile.fun.spiciness / 25)
                                  ? profile.color
                                  : '#E8E0D5'
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Right: Specimen Detail Card */}
            <div className="bg-white border-2 border-[#2A2520] p-8 shadow-lg">
              {/* Header with catalog style */}
              <div className="flex items-start gap-6 mb-6 pb-6 border-b-2 border-[#E8E0D5]">
                {/* Large portrait */}
                <div
                  className="w-24 h-32 rounded-t-full overflow-hidden border-2 flex-shrink-0 bg-[#E8E0D5]"
                  style={{ borderColor: current.color }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={current.image}
                    alt={current.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <div className="text-[10px] text-[#B5A595] font-mono mb-1 tracking-wider">
                    SPECIMEN #{String(personalityProfiles.findIndex(p => p.id === current.id) + 1).padStart(3, '0')}
                  </div>
                  <h2 className="font-serif text-2xl font-bold mb-1">{current.name}</h2>
                  <p className="text-sm text-[#6B5B4B] mb-3">{current.era} · {current.title}</p>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] text-[#8B7B6B] tracking-wider uppercase">Spiciness Level</span>
                    <span className="text-lg font-serif font-bold" style={{ color: current.color }}>
                      {current.fun.spiciness}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Quote */}
              <div className="mb-6">
                <Quote className="w-4 h-4 mb-2" style={{ color: current.color }} />
                <p className="text-base text-[#4A3A2A] italic leading-relaxed">{current.quote}</p>
              </div>

              {/* Profile Details */}
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div>
                  <div className="text-[10px] text-[#8B7B6B] mb-2 tracking-[0.2em] uppercase">Voice</div>
                  <p className="text-sm text-[#4A3A2A] mb-2">{current.profile.voice.tone}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {current.profile.voice.patterns.map((p, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 text-[10px] bg-[#F5F0E8] text-[#6B5B4B] border border-[#E8E0D5]"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[#8B7B6B] mb-2 tracking-[0.2em] uppercase">Expertise</div>
                  <div className="flex flex-wrap gap-1.5">
                    {current.profile.expertise.map((e, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 text-xs border"
                        style={{
                          borderColor: current.color,
                          color: current.color
                        }}
                      >
                        {e}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Roast & Facts */}
              <div className="space-y-4 pt-4 border-t-2 border-[#E8E0D5]">
                <div className="p-4 bg-[#F5F0E8] border-l-4" style={{ borderColor: current.color }}>
                  <div className="text-[10px] text-[#8B7B6B] mb-1 tracking-[0.2em] uppercase">Curator's Note</div>
                  <p className="text-sm text-[#4A3A2A] italic">"{current.fun.roast}"</p>
                </div>
                <div>
                  <div className="text-[10px] text-[#8B7B6B] mb-2 tracking-[0.2em] uppercase">Notable Facts</div>
                  <ul className="text-sm text-[#6B5B4B] space-y-1.5">
                    {current.fun.facts.map((f, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-[#8B7B6B] mt-1">◇</span>
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="max-w-md mx-auto text-center">
            {!showExtract ? (
              <>
                <button
                  type="button"
                  onClick={() => setShowExtract(true)}
                  className="group w-full py-5 bg-[#2A2520] text-[#F5F0E8] font-serif text-lg tracking-wide transition-all hover:bg-[#3A3530] shadow-lg"
                >
                  <Play className="w-4 h-4 inline mr-2" />
                  Extract {current.shortName}
                  <ArrowRight className="w-4 h-4 inline ml-2 group-hover:translate-x-1 transition-transform" />
                </button>
                <p className="mt-4 text-xs text-[#8B7B6B]">
                  <Eye className="w-3 h-3 inline mr-1" />
                  Public domain data · No login required · MIT licensed
                </p>
              </>
            ) : (
              <div className="bg-white border-2 border-[#2A2520] p-6 text-left shadow-lg">
                <div className="flex items-center gap-4 mb-4 pb-4 border-b border-[#E8E0D5]">
                  <div
                    className="w-12 h-16 rounded-t-full overflow-hidden border-2 flex-shrink-0 bg-[#E8E0D5]"
                    style={{ borderColor: current.color }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={current.image}
                      alt={current.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="font-serif font-bold" style={{ color: current.color }}>
                      Extract {current.name}
                    </div>
                    <div className="text-xs text-[#8B7B6B]">or enter any username</div>
                  </div>
                </div>

                <div className="relative mb-4">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B5A595]">@</span>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="username"
                    className="w-full pl-10 pr-4 py-3 bg-[#F5F0E8] border-2 border-[#D4C9B5] text-[#2A2520] placeholder-[#B5A595] focus:outline-none focus:border-[#2A2520]"
                    autoFocus
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      window.location.href = `/fun?character=${current.id}${username ? `&username=${username}` : ''}`
                    }}
                    className="flex-1 py-3 bg-[#2A2520] text-[#F5F0E8] font-serif tracking-wide transition-all hover:bg-[#3A3530]"
                  >
                    <Zap className="w-4 h-4 inline mr-2" />
                    Extract
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowExtract(false)}
                    className="px-4 border-2 border-[#D4C9B5] text-[#6B5B4B] hover:border-[#2A2520] hover:text-[#2A2520] transition-colors"
                    title="Pick a different personality"
                    aria-label="Pick a different personality"
                  >
                    <Sparkles className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Footer note */}
          <div className="mt-16 pt-8 border-t-2 border-[#D4C9B5]">
            <div className="text-center">
              <p className="text-xs text-[#8B7B6B] tracking-wide mb-2">
                All portraits sourced from Wikimedia Commons · Public Domain
              </p>
              <p className="text-[10px] text-[#B5A595] tracking-widest uppercase">
                A PCP Community Project
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
