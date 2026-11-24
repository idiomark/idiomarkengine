/**
 * Minecraft Adapter for Idiomark
 *
 * Extracts personality data from Minecraft server logs and player interactions.
 * Supports multiple server types and log formats.
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

import type {
  MinecraftAuth,
  MinecraftChatMessage,
  MinecraftFetchOptions,
  MinecraftAdapterOutput
} from './types'

export type {
  MinecraftAuth,
  MinecraftChatMessage,
  MinecraftFetchOptions,
  MinecraftAdapterOutput
}

// ============================================
// Error Classes
// ============================================

export class MinecraftAdapterError extends Error {
  constructor(
    message: string,
    public code: string,
    public details?: any
  ) {
    super(message)
    this.name = 'MinecraftAdapterError'
  }
}

export class MinecraftLogNotFoundError extends MinecraftAdapterError {
  constructor(path: string) {
    super(
      `Minecraft log file not found: ${path}`,
      'LOG_NOT_FOUND',
      { path }
    )
    this.name = 'MinecraftLogNotFoundError'
  }
}

export class MinecraftLogParseError extends MinecraftAdapterError {
  constructor(message: string, public line?: string) {
    super(message, 'LOG_PARSE_ERROR')
    this.name = 'MinecraftLogParseError'
  }
}

// ============================================
// Log Pattern Matchers
// ============================================

const LOG_PATTERNS = {
  // Vanilla Minecraft
  vanilla: {
    chat: /^\[(?<timestamp>\d{2}:\d{2}:\d{2})\] \[(?:Not )?Server\] (?<username>[^<]+?): (?<content>.+)$/,
    join: /^\[(?<timestamp>\d{2}:\d{2}:\d{2})\] (?<username>[^\s]+) joined the game$/,
    leave: /^\[(?<timestamp>\d{2}:\d{2}:\d{2})\] (?<username>[^\s]+) left the game$/,
    death: /^\[(?<timestamp>\d{2}:\d{2}:\d{2})\] (?<username>[^\s]+) (?<content>(?:was slain by .+?|died|fell .+?|blew up|hit the ground too hard))$/,
    achievement: /^\[(?<timestamp>\d{2}:\d{2}:\d{2})\] (?<username>[^\s]+) has (?:just earned|made the advancement) (?<content>.+)$/,
    command: /^\[(?<timestamp>\d{2}:\d{2}:\d{2})\] \[(?!\]) (?<username>[^\s]+) issued server command: (?<content>\/.+)$/
  },
  // Bukkit/Spigot/Paper
  bukkit: {
    chat: /^\[(?<timestamp>\d{2}:\d{2}:\d{2}) (?:INFO|WARN)\]\s*(?<username>[^<]+?): (?<content>.+)$/,
    join: /^\[(?<timestamp>\d{2}:\d{2}:\d{2}) (?:INFO)\] (?<username>[^\s]+) (?:joined the game|logged in)$/,
    leave: /^\[(?<timestamp>\d{2}:\d{2}:\d{2}) (?:INFO)\] (?<username>[^\s]+) (?:left the game|logged out)$/,
    death: /^\[(?<timestamp>\d{2}:\d{2}:\d{2}) (?:INFO)\] (?<username>[^\s]+) (?<content>(?:was slain|died|fell))/
  },
  // Modern log4j format (1.14+)
  modern: {
    prefix: /^\[(?<timestamp>\d{2}:\d{2}:\d{2})\] \[(?<level>[^\]]+)\] \[(?:(?<thread>[^\]]+)\] )?(?<logger>[^\]]+)\](?: \[(?<dimension>[^\]]+)\])?/,
    chat: /<(?<username>[^>]+)> (?<content>.+)$/,
    join: /(?<username>[^\s]+) (?:joined|logged in) the game/,
    leave: /(?<username>[^\s]+) (?:left|logged out) the game/
  }
}

// Minecraft-specific terms for personality analysis
const MINECRAFT_ITEMS = [
  'diamond', 'gold', 'iron', 'stone', 'wood', 'crafting', 'enchanting',
  'sword', 'pickaxe', 'axe', 'bow', 'armor', 'shield', 'torch',
  'redstone', 'piston', 'hopper', 'chest', 'furnace', 'bed',
  'nether', 'end', 'overworld', 'biome', 'village', 'stronghold'
]

const MINECRAFT_MOBS = [
  'creeper', 'zombie', 'skeleton', 'spider', 'enderman', 'witch',
  'pig', 'cow', 'sheep', 'chicken', 'wolf', 'cat', 'villager',
  'blaze', 'ghast', 'wither', 'ender dragon', 'warden'
]

const MINECRAFT_ACHIEVEMENTS = [
  'getting wood', 'benchmarking', 'time to farm', 'return to sender',
  'into fire', 'local brewery', 'iron belly', 'not today, thank you'
]

// ============================================
// Main Adapter Class
// ============================================

export class MinecraftAdapter implements PlatformAdapter {
  readonly name = 'minecraft'
  private auth: MinecraftAuth
  private logPath: string
  private serverType: 'vanilla' | 'bukkit' | 'spigot' | 'paper' | 'forge'

  constructor(auth: MinecraftAuth) {
    this.auth = auth
    this.logPath = auth.logPath
    this.serverType = auth.serverType || 'vanilla'
  }

  /**
   * Validate log file exists and is readable
   */
  async authenticate(): Promise<boolean> {
    try {
      const fs = await import('fs/promises')
      await fs.access(this.logPath, fs.constants.R_OK)
      return true
    } catch {
      throw new MinecraftLogNotFoundError(this.logPath)
    }
  }

  /**
   * Fetch and parse Minecraft logs
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const mcOptions = options as unknown as MinecraftFetchOptions

    // Ensure log file exists
    await this.authenticate()

    const fs = await import('fs/promises')

    // Read log file
    const logContent = await fs.readFile(this.logPath, 'utf-8')

    // Parse log lines
    const messages = this.parseLogs(logContent, mcOptions)

    return messages as unknown as RawContent[]
  }

  /**
   * Parse Minecraft log file into structured messages
   */
  private parseLogs(logContent: string, options: MinecraftFetchOptions = {}): MinecraftChatMessage[] {
    const lines = logContent.split('\n')
    const messages: MinecraftChatMessage[] = []
    let currentDate = new Date()
    let messageId = 0

    const {
      limit = 1000,
      messageType,
      startDate,
      endDate,
      includeSystemMessages = true,
      playerFilter
    } = options

    for (const line of lines) {
      if (line.trim() === '') continue

      // Detect date changes in log (for multi-day logs)
      const dateMatch = line.match(/^\[(?<date>\d{4}-\d{2}-\d{2})\]/)
      if (dateMatch) {
        currentDate = new Date(dateMatch.groups!.date)
        continue
      }

      const parsed = this.parseLine(line, currentDate)
      if (!parsed) continue

      // Apply filters
      if (playerFilter && parsed.author?.username !== playerFilter) continue
      if (messageType && !messageType.includes(parsed.type)) continue
      if (!includeSystemMessages && ['join', 'leave', 'death', 'system'].includes(parsed.type)) continue

      // Date range filtering
      const msgDate = new Date(parsed.timestamp)
      if (startDate && msgDate < startDate) continue
      if (endDate && msgDate > endDate) continue

      parsed.id = `mc_${messageId++}`
      messages.push(parsed)

      if (messages.length >= (limit || 1000)) break
    }

    return messages
  }

  /**
   * Parse a single log line
   */
  private parseLine(line: string, date: Date): MinecraftChatMessage | null {
    // Try vanilla patterns first
    let parsed = this.tryMatchPatterns(line, LOG_PATTERNS.vanilla, date)
    if (parsed) return parsed

    // Try Bukkit patterns
    parsed = this.tryMatchPatterns(line, LOG_PATTERNS.bukkit, date)
    if (parsed) return parsed

    // Try modern format
    const modernMatch = line.match(LOG_PATTERNS.modern.prefix)
    if (modernMatch) {
      const timestamp = new Date(date)
      const [hours, minutes, seconds] = modernMatch.groups!.timestamp.split(':')
      timestamp.setHours(parseInt(hours), parseInt(minutes), parseInt(seconds))

      // Extract actual message content after the prefix
      const messageContent = line.substring(modernMatch[0].length).trim()

      // Check for chat, join, leave patterns in the content
      const chatMatch = messageContent.match(LOG_PATTERNS.modern.chat)
      if (chatMatch) {
        return {
          id: '',
          timestamp: timestamp.toISOString(),
          type: 'chat',
          content: chatMatch.groups!.content,
          author: {
            id: chatMatch.groups!.username,
            username: chatMatch.groups!.username
          }
        }
      }

      const joinMatch = messageContent.match(LOG_PATTERNS.modern.join)
      if (joinMatch) {
        return {
          id: '',
          timestamp: timestamp.toISOString(),
          type: 'join',
          content: `${joinMatch.groups!.username} joined the game`,
          author: {
            id: joinMatch.groups!.username,
            username: joinMatch.groups!.username
          }
        }
      }
    }

    // System messages that don't match patterns
    if (line.includes('[Server]') || line.includes('[INFO]')) {
      return {
        id: '',
        timestamp: date.toISOString(),
        type: 'system',
        content: line
      }
    }

    return null
  }

  /**
   * Try matching a line against a set of patterns
   */
  private tryMatchPatterns(
    line: string,
    patterns: typeof LOG_PATTERNS.vanilla,
    date: Date
  ): MinecraftChatMessage | null {
    for (const [type, pattern] of Object.entries(patterns)) {
      const match = line.match(pattern as RegExp)
      if (match) {
        const groups = match.groups!
        const timestamp = new Date(date)
        if (groups.timestamp) {
          const [hours, minutes, seconds] = groups.timestamp.split(':')
          timestamp.setHours(parseInt(hours), parseInt(minutes), parseInt(seconds))
        }

        const content = groups.content || `(${type})`

        let messageType: MinecraftChatMessage['type'] = 'chat'
        if (type === 'join') messageType = 'join'
        else if (type === 'leave') messageType = 'leave'
        else if (type === 'death') messageType = 'death'
        else if (type === 'achievement') messageType = 'achievement'
        else if (type === 'command') messageType = 'command'

        return {
          id: '',
          timestamp: timestamp.toISOString(),
          type: messageType,
          content,
          author: groups.username ? {
            id: groups.username,
            username: groups.username
          } : undefined
        }
      }
    }
    return null
  }

  /**
   * Normalize to Idiomark format
   */
  normalize(raw: RawContent): NormalizedContent {
    const msg = raw as unknown as MinecraftChatMessage

    return {
      id: msg.id,
      platform: this.name,
      type: msg.type === 'chat' ? 'post' : 'comment',
      text: msg.content,
      timestamp: msg.timestamp,
      author: msg.author || {
        id: 'server',
        username: 'Server',
        name: 'Server'
      },
      metadata: {
        messageType: msg.type,
        server: msg.metadata?.server,
        world: msg.metadata?.world,
        dimension: msg.metadata?.dimension
      },
      raw: msg
    }
  }

  /**
   * Extract personality signals from Minecraft logs
   */
  extractPersonalitySignals(messages: MinecraftChatMessage[]): MinecraftAdapterOutput['personalitySignals'] {
    const playerMessages = messages.filter(m => m.type === 'chat')
    const commands = messages.filter(m => m.type === 'command')
    const deaths = messages.filter(m => m.type === 'death')
    const achievements = messages.filter(m => m.type === 'achievement')

    // Voice analysis
    const commonPhrases = this.extractCommonPhrases(playerMessages)
    const emojiUsage = this.extractEmojiUsage(playerMessages)
    const slang = this.extractSlang(playerMessages)

    // Communication patterns
    const commandUsage = this.analyzeCommands(commands)

    // Interests
    const favoriteActivities = this.detectActivities(playerMessages)
    const mentionedItems = this.extractMentions(playerMessages, MINECRAFT_ITEMS)
    const mentionedMobs = this.extractMentions(playerMessages, MINECRAFT_MOBS)
    const mentionedPlayers = this.extractMentionedPlayers(playerMessages)

    // Values analysis
    const cooperation = this.analyzeCooperation(playerMessages)
    const leadership = this.analyzeLeadership(playerMessages, commands)
    const creativity = this.analyzeCreativity(playerMessages, achievements)
    const exploration = this.analyzeExploration(playerMessages)
    const pvpTendency = this.analyzePvPTendency(playerMessages)

    // Gaming patterns
    const playstyle = this.detectPlayStyle(playerMessages)
    const preferredTimeOfDay = this.analyzeTimePatterns(playerMessages)
    const mostPlayedWorlds = this.extractWorlds(messages)
    const achievementFocus = this.extractAchievementFocus(achievements)

    return {
      voice: {
        commonPhrases,
        emojiUsage,
        slang
      },
      communication: {
        messageCount: playerMessages.length,
        avgMessageLength: this.avgMessageLength(playerMessages),
        commandUsage,
        responseTime: this.estimateResponseTime(messages)
      },
      interests: {
        favoriteActivities,
        mentionedItems,
        mentionedMobs,
        mentionedPlayers
      },
      values: {
        cooperation,
        leadership,
        creativity,
        exploration,
        pvpTendency
      },
      gaming: {
        playstyle,
        preferredTimeOfDay,
        mostPlayedWorlds,
        achievementFocus
      }
    }
  }

  /**
   * Get structured output for Idiomark analysis
   */
  async getStructuredOutput(options: MinecraftFetchOptions = {}): Promise<MinecraftAdapterOutput> {
    const messages = await this.fetchData(options)

    const playerMessages = messages.filter(m =>
      (m as unknown as MinecraftChatMessage).type === 'chat'
    ) as unknown as RawContent[]

    const systemMessages = messages.filter(m =>
      ['join', 'leave', 'death', 'system'].includes(
        (m as unknown as MinecraftChatMessage).type
      )
    ) as unknown as RawContent[]

    const players = new Set(
      messages.map(m => (m as unknown as MinecraftChatMessage).author?.username).filter((name): name is string => Boolean(name))
    )

    const personalitySignals = this.extractPersonalitySignals(
      messages as unknown as MinecraftChatMessage[]
    )

    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    return {
      rawContent: messages.map(m => (m as unknown as MinecraftChatMessage).content),
      metadata: {
        sampleSize: messages.length,
        timeframe: {
          from: startDate.toISOString(),
          to: endDate.toISOString()
        },
        sources: ['minecraft'],
        messageTypes: [...new Set(messages.map(m => (m as unknown as MinecraftChatMessage).type))],
        playersSeen: Array.from(players),
        totalMessages: messages.length,
        systemMessages: systemMessages.length,
        playerMessages: playerMessages.length
      },
      personalitySignals
    }
  }

  // ============================================
  // Private Helper Methods
  // ============================================

  private extractCommonPhrases(messages: MinecraftChatMessage[]): string[] {
    const phrases = new Map<string, number>()

    for (const msg of messages) {
      const words = msg.content.toLowerCase().split(/\s+/)
      for (let i = 0; i < words.length - 1; i++) {
        const phrase = `${words[i]} ${words[i + 1]}`
        phrases.set(phrase, (phrases.get(phrase) || 0) + 1)
      }
    }

    return Array.from(phrases.entries())
      .filter(([_, count]) => count >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([phrase]) => phrase)
  }

  private extractEmojiUsage(messages: MinecraftChatMessage[]): Array<{ emoji: string; count: number }> {
    const emojis = new Map<string, number>()
    const emojiRegex = /\p{Emoji}/gu

    for (const msg of messages) {
      const found = msg.content.match(emojiRegex)
      found?.forEach(e => emojis.set(e, (emojis.get(e) || 0) + 1))
    }

    return Array.from(emojis.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([emoji, count]) => ({ emoji, count }))
  }

  private extractSlang(messages: MinecraftChatMessage[]): string[] {
    const minecraftSlang = [
      'gg', 'ez', 'rekt', 'pvp', 'grief', 'camp', 'rage quit',
      'rq', 'rip', 'brb', 'afk', 'tpa', 'tp', 'spawn', 'warps'
    ]

    const found = new Set<string>()
    for (const msg of messages) {
      const lower = msg.content.toLowerCase()
      for (const slang of minecraftSlang) {
        if (lower.includes(slang)) {
          found.add(slang)
        }
      }
    }

    return Array.from(found)
  }

  private analyzeCommands(commands: MinecraftChatMessage[]): Record<string, number> {
    const usage = new Map<string, number>()

    for (const cmd of commands) {
      const commandName = cmd.content.split(/\s+/)[0]
      usage.set(commandName, (usage.get(commandName) || 0) + 1)
    }

    return Object.fromEntries(usage)
  }

  private detectActivities(messages: MinecraftChatMessage[]): string[] {
    const activities = [
      'building', 'mining', 'farming', 'exploring', 'pvp',
      'redstone', 'trading', 'raiding', 'decorating'
    ]

    const detected = new Set<string>()
    for (const msg of messages) {
      const lower = msg.content.toLowerCase()
      for (const activity of activities) {
        if (lower.includes(activity)) {
          detected.add(activity)
        }
      }
    }

    return Array.from(detected)
  }

  private extractMentions(messages: MinecraftChatMessage[], terms: string[]): string[] {
    const mentioned = new Set<string>()

    for (const msg of messages) {
      const lower = msg.content.toLowerCase()
      for (const term of terms) {
        if (lower.includes(term)) {
          mentioned.add(term)
        }
      }
    }

    return Array.from(mentioned)
  }

  private extractMentionedPlayers(messages: MinecraftChatMessage[]): string[] {
    const mentioned = new Set<string>()
    const mentionRegex = /@(?<username>\w+)/g

    for (const msg of messages) {
      const matches = msg.content.matchAll(mentionRegex)
      for (const m of matches) {
        mentioned.add(m.groups!.username)
      }
    }

    return Array.from(mentioned)
  }

  private avgMessageLength(messages: MinecraftChatMessage[]): number {
    if (messages.length === 0) return 0
    const total = messages.reduce((sum, m) => sum + m.content.length, 0)
    return Math.round(total / messages.length)
  }

  private estimateResponseTime(messages: MinecraftChatMessage[]): number {
    // Estimate based on chat pace (simplified)
    const timestamps = messages.map(m => new Date(m.timestamp).getTime())
    if (timestamps.length < 2) return 0

    const gaps: number[] = []
    for (let i = 1; i < timestamps.length; i++) {
      gaps.push(timestamps[i] - timestamps[i - 1])
    }

    return Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length / 1000)
  }

  private analyzeCooperation(messages: MinecraftChatMessage[]): number {
    const cooperationKeywords = [
      'help', 'team', 'together', 'share', 'give', 'trade',
      'collaborate', 'build together', 'let\'s build', 'work'
    ]

    let matches = 0
    for (const msg of messages) {
      const lower = msg.content.toLowerCase()
      for (const keyword of cooperationKeywords) {
        if (lower.includes(keyword)) {
          matches++
          break
        }
      }
    }

    return Math.min(1, matches / Math.max(1, messages.length / 10))
  }

  private analyzeLeadership(messages: MinecraftChatMessage[], commands: MinecraftChatMessage[]): number {
    // Leadership based on command usage and guiding others
    const leadershipCommands = ['op', 'kick', 'ban', 'tp', 'warp', 'sethome']
    let commandScore = 0

    for (const cmd of commands) {
      const cmdName = cmd.content.split(/\s+/)[0].toLowerCase()
      if (leadershipCommands.some(lc => cmdName.includes(lc))) {
        commandScore++
      }
    }

    const guidanceKeywords = ['follow me', 'come here', 'let\'s go', 'everyone']
    let guidanceScore = 0

    for (const msg of messages) {
      const lower = msg.content.toLowerCase()
      for (const keyword of guidanceKeywords) {
        if (lower.includes(keyword)) {
          guidanceScore++
          break
        }
      }
    }

    return Math.min(1, (commandScore + guidanceScore) / Math.max(1, messages.length / 20))
  }

  private analyzeCreativity(messages: MinecraftChatMessage[], achievements: MinecraftChatMessage[]): number {
    const creativeKeywords = [
      'build', 'design', 'create', 'art', 'cool', 'nice',
      'beautiful', 'amazing', 'redstone', 'farm'
    ]

    let matches = 0
    for (const msg of messages) {
      const lower = msg.content.toLowerCase()
      for (const keyword of creativeKeywords) {
        if (lower.includes(keyword)) {
          matches++
          break
        }
      }
    }

    const achievementBonus = achievements.length * 2

    return Math.min(1, (matches + achievementBonus) / Math.max(1, messages.length / 15))
  }

  private analyzeExploration(messages: MinecraftChatMessage[]): number {
    const explorationKeywords = [
      'explore', 'find', 'discover', 'new', 'cave', 'biome',
      'ocean', 'nether', 'end', 'travel', 'journey', 'adventure'
    ]

    let matches = 0
    for (const msg of messages) {
      const lower = msg.content.toLowerCase()
      for (const keyword of explorationKeywords) {
        if (lower.includes(keyword)) {
          matches++
          break
        }
      }
    }

    return Math.min(1, matches / Math.max(1, messages.length / 25))
  }

  private analyzePvPTendency(messages: MinecraftChatMessage[]): number {
    const pvpKeywords = [
      'fight', 'kill', 'pvp', 'attack', 'battle', 'sword',
      'armor', 'attack', 'defend', 'raid', 'war'
    ]

    let matches = 0
    for (const msg of messages) {
      const lower = msg.content.toLowerCase()
      for (const keyword of pvpKeywords) {
        if (lower.includes(keyword)) {
          matches++
          break
        }
      }
    }

    return Math.min(1, matches / Math.max(1, messages.length / 20))
  }

  private detectPlayStyle(messages: MinecraftChatMessage[]): string[] {
    const styles = new Set<string>()

    const builderKeywords = ['build', 'construct', 'architect', 'design', 'house']
    const fighterKeywords = ['pvp', 'fight', 'battle', 'kill', 'attack']
    const explorerKeywords = ['explore', 'find', 'discover', 'travel', 'search']
    const redstonerKeywords = ['redstone', 'piston', 'circuit', 'machine', 'farm']
    const socialPlayerKeywords = ['server', 'spawn', 'hub', 'meet', 'talk']

    const content = messages.map(m => m.content.toLowerCase()).join(' ')

    if (builderKeywords.some(k => content.includes(k))) styles.add('builder')
    if (fighterKeywords.some(k => content.includes(k))) styles.add('fighter')
    if (explorerKeywords.some(k => content.includes(k))) styles.add('explorer')
    if (redstonerKeywords.some(k => content.includes(k))) styles.add('redstoner')
    if (socialPlayerKeywords.some(k => content.includes(k))) styles.add('social')

    return Array.from(styles)
  }

  private analyzeTimePatterns(messages: MinecraftChatMessage[]): string[] {
    const hourCounts = new Map<number, number>()

    for (const msg of messages) {
      const date = new Date(msg.timestamp)
      const hour = date.getHours()
      hourCounts.set(hour, (hourCounts.get(hour) || 0) + 1)
    }

    // Find top time periods
    const periods = {
      'early morning (6-9)': 0,
      'mid-morning (9-12)': 0,
      'afternoon (12-17)': 0,
      'evening (17-21)': 0,
      'late night (21-6)': 0
    }

    for (const [hour, count] of hourCounts) {
      if (hour >= 6 && hour < 9) periods['early morning (6-9)'] += count
      else if (hour >= 9 && hour < 12) periods['mid-morning (9-12)'] += count
      else if (hour >= 12 && hour < 17) periods['afternoon (12-17)'] += count
      else if (hour >= 17 && hour < 21) periods['evening (17-21)'] += count
      else periods['late night (21-6)'] += count
    }

    return Object.entries(periods)
      .sort((a, b) => b[1] - a[1])
      .filter(([_, count]) => count > 0)
      .slice(0, 3)
      .map(([period]) => period)
  }

  private extractWorlds(messages: MinecraftChatMessage[]): string[] {
    const worlds = new Set<string>()

    for (const msg of messages) {
      const world = msg.metadata?.world
      if (world) {
        worlds.add(world)
      }
    }

    return Array.from(worlds)
  }

  private extractAchievementFocus(achievements: MinecraftChatMessage[]): string[] {
    const focus = new Set<string>()

    for (const ach of achievements) {
      const content = ach.content.toLowerCase()

      if (content.includes('kill') || content.includes('slay')) focus.add('combat')
      if (content.includes('mine') || content.includes('dig')) focus.add('mining')
      if (content.includes('craft')) focus.add('crafting')
      if (content.includes('breed')) focus.add('farming')
      if (content.includes('enchant')) focus.add('enchanting')
    }

    return Array.from(focus)
  }
}

// ============================================
// Convenience Factory Functions
// ============================================

/**
 * Create a Minecraft adapter instance
 */
export function createMinecraftAdapter(
  logPath: string,
  options?: {
    username?: string
    serverType?: MinecraftAuth['serverType']
  }
): MinecraftAdapter {
  return new MinecraftAdapter({
    logPath,
    username: options?.username,
    serverType: options?.serverType
  })
}

/**
 * Quick fetch of Minecraft logs
 */
export async function fetchMinecraftLogs(
  logPath: string,
  options?: MinecraftFetchOptions & { serverType?: MinecraftAuth['serverType'] }
): Promise<MinecraftAdapterOutput> {
  const adapter = createMinecraftAdapter(logPath, options)
  return adapter.getStructuredOutput(options)
}
