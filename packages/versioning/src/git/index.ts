/**
 * Idiomark Versioning - Git Wrapper
 *
 * Git-based version control operations for Idiomark files
 */

import { v4 as uuidv4 } from 'uuid'
import { exec } from 'child_process'
import { promisify } from 'util'
import { join } from 'path'
import type {
  Commit,
  Branch,
  Diff,
  MergeResult,
  HistoryOptions,
  IdiomarkFileContent
} from '../types.js'

const execAsync = promisify(exec)

// ============================================================================
// Git Repository Manager
// ============================================================================

/**
 * Git repository manager for Idiomark files
 *
 * Each Idiomark file gets its own git repository for version tracking
 */
export class GitRepository {
  private readonly repoPath: string
  private readonly gitPath: string

  constructor(repoPath: string) {
    this.repoPath = repoPath
    this.gitPath = join(repoPath, '.git')
  }

  // ========================================================================
  // Repository Operations
  // ========================================================================

  /**
   * Initialize a new git repository
   */
  async init(): Promise<void> {
    await execAsync('git init', { cwd: this.repoPath })
    await this.configureRepo()
  }

  /**
   * Clone a repository
   */
  async clone(source: string, target: string): Promise<void> {
    await execAsync(`git clone "${source}" "${target}"`)
  }

  /**
   * Get repository status
   */
  async status(): Promise<GitStatus> {
    try {
      const result = await execAsync('git status --porcelain', {
        cwd: this.repoPath
      })
      return this.parseStatus(result.stdout)
    } catch {
      return { clean: true, staged: [], unstaged: [], untracked: [] }
    }
  }

  /**
   * Check if repository has changes
   */
  async hasChanges(): Promise<boolean> {
    const status = await this.status()
    return !status.clean
  }

  // ========================================================================
  // Commit Operations
  // ========================================================================

  /**
   * Commit changes to a Idiomark file
   */
  async commit(
    fileContent: IdiomarkFileContent,
    message: string,
    author: CommitAuthor
  ): Promise<Commit> {
    // Stage the file
    await this.stageFile(fileContent)

    // Create commit
    await execAsync(
      `git commit -m "${this.escapeMessage(message)}" ` +
      `--author="${author.name} <${author.email}>"`,
      { cwd: this.repoPath }
    )

    // Get commit info
    const sha = await this.getCurrentHead()
    const shortSha = sha.substring(0, 7)
    const parents = await this.getParents(sha)

    return {
      sha,
      shortSha,
      message,
      author,
      timestamp: new Date(),
      parents,
      file: {
        id: (fileContent as any).id,
        content: fileContent,
        contentHash: this.hashContent(fileContent),
        size: JSON.stringify(fileContent).length
      },
      branches: await this.getBranchesForCommit(sha),
      tags: []
    }
  }

  /**
   * Get current HEAD commit
   */
  async getCurrentHead(): Promise<string> {
    const result = await execAsync('git rev-parse HEAD', { cwd: this.repoPath })
    return result.stdout.trim()
  }

  /**
   * Get commit by SHA
   */
  async getCommit(sha: string): Promise<Commit> {
    // Get commit metadata
    const logResult = await execAsync(
      `git log -1 --format="%H%n%an%n%ae%n%P%n%D" ${sha}`,
      { cwd: this.repoPath }
    )
    const lines = logResult.stdout.split('\n').filter(l => l.length > 0)

    const [sha, authorName, authorEmail, timestamp, message] = lines

    const parents = await this.getParents(sha)
    const branches = await this.getBranchesForCommit(sha)
    const file = await this.getFileAtCommit(sha)

    return {
      sha,
      shortSha: sha.substring(0, 7),
      message,
      author: {
        name: authorName,
        email: authorEmail
      },
      timestamp: new Date(parseInt(timestamp) * 1000),
      parents,
      file,
      branches,
      tags: []
    }
  }

  /**
   * Get commit history
   */
  async getHistory(
    fileId: string,
    options: HistoryOptions = {}
  ): Promise<Commit[]> {
    let command = `git log --all`

    // Build options
    if (options.limit) {
      command += ` -n ${options.limit}`
    }

    if (options.order === 'asc') {
      command += ` --reverse`
    }

    if (options.branch) {
      command += ` ${options.branch}`
    }

    if (options.author) {
      command += ` --author="${options.author}"`
    }

    if (options.since) {
      command += ` --since=${Math.floor(options.since.getTime() / 1000)}`
    }

    if (options.until) {
      command += ` --until=${Math.floor(options.until.getTime() / 1000)}`
    }

    // Format: SHA|an|ae|timestamp|message
    command += ` --format="%H|%an|%ae|%ct|%s"`

    try {
      const result = await execAsync(command, { cwd: this.repoPath })

      return result.stdout.split('\n')
        .filter(line => line.trim().length > 0)
        .map(line => {
          const [sha, name, email, unixTime, message] = line.split('|')
          const timestamp = new Date(parseInt(unixTime) * 1000)

          return {
            sha,
            shortSha: sha.substring(0, 7),
            message,
            author: { name, email },
            timestamp,
            parents: [], // Would need additional call
            file: { id: fileId }, // contentHash/size omitted: unavailable without a `git show` per commit
            branches: [],
            tags: []
          }
        })
    } catch (error) {
      return []
    }
  }

  // ========================================================================
  // Branch Operations
  // ========================================================================

  /**
   * List all branches
   */
  async listBranches(): Promise<Branch[]> {
    const result = await execAsync('git branch -a', { cwd: this.repoPath })
    const lines = result.stdout.split('\n').filter(l => l.trim().length > 0)

    const branches: Branch[] = []
    const mainHead = await this.getCommit('refs/heads/main')

    for (const line of lines) {
      const isCurrent = line.startsWith('*')
      const branchName = line.replace('* ', '').trim()
      const isRemote = branchName.includes('/')

      if (isRemote) continue // Skip remote branches for now

      const head = await this.getCommit(`refs/heads/${branchName}`)
      const createdAt = await this.getBranchCreationDate(branchName)

      branches.push({
        name: branchName,
        type: this.getBranchType(branchName),
        head: head.sha,
        createdAt,
        updatedAt: head.timestamp,
        protected: this.isProtectedBranch(branchName),
        ahead: await this.getAheadBehind(branchName, mainHead.sha)
      })
    }

    return branches.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
  }

  /**
   * Create a new branch
   */
  async createBranch(name: string, startPoint = 'HEAD'): Promise<void> {
    await execAsync(`git branch ${name} ${startPoint}`, { cwd: this.repoPath })
  }

  /**
   * Switch to a branch
   */
  async checkout(branch: string): Promise<void> {
    await execAsync(`git checkout ${branch}`, { cwd: this.repoPath })
  }

  /**
   * Delete a branch
   */
  async deleteBranch(name: string, force: boolean = false): Promise<void> {
    const forceFlag = force ? '-D' : '-d'
    await execAsync(`git branch ${forceFlag} ${name}`, { cwd: this.repoPath })
  }

  // ========================================================================
  // Private Methods
  // ========================================================================

  private async stageFile(content: IdiomarkFileContent): Promise<void> {
    const filename = (content as any).id + '.json'
    const filepath = join(this.repoPath, filename)

    // Write file
    await Bun.write(filepath, JSON.stringify(content, null, 2))

    // Stage file
    await execAsync(`git add "${filename}"`, { cwd: this.repoPath })
  }

  private async getParents(sha: string): Promise<string[]> {
    try {
      const result = await execAsync(`git log -1 --format=%P ${sha}`, {
        cwd: this.repoPath
      })
      return result.stdout.trim().split(' ').filter(p => p.length > 0)
    } catch {
      return []
    }
  }

  private async getCurrentBranch(): Promise<string> {
    try {
      const result = await execAsync('git rev-parse --abbrev-ref HEAD', {
        cwd: this.repoPath
      })
      return result.stdout.trim()
    } catch {
      return 'main'
    }
  }

  private async getBranchesForCommit(sha: string): Promise<string[]> {
    try {
      const result = await execAsync(`git branch --contains ${sha}`, {
        cwd: this.repoPath
      })
      return result.stdout
        .split('\n')
        .filter(l => l.trim().length > 0)
        .map(l => l.replace('* ', '').trim())
        .filter(name => !name.includes('/')) // Exclude remotes
    } catch {
      return []
    }
  }

  private async getFileAtCommit(sha: string): Promise<any> {
    try {
      const filename = `${sha}.json`
      const result = await execAsync(`git show ${sha}:${filename}`, {
        cwd: this.repoPath
      })
      return JSON.parse(result.stdout)
    } catch {
      return null
    }
  }

  private async getBranchCreationDate(branch: string): Promise<Date> {
    try {
      const result = await execAsync(
        `git log --reverse --format=%ct ${branch} | head -n1`,
        { cwd: this.repoPath }
      )
      const timestamp = parseInt(result.stdout.trim()) * 1000
      return new Date(timestamp)
    } catch {
      return new Date()
    }
  }

  private isProtectedBranch(name: string): boolean {
    return name === 'main' || name.startsWith('release/')
  }

  private getBranchType(name: string): 'main' | 'feature' | 'release' {
    if (name === 'main') return 'main'
    if (name.startsWith('release/') || name.startsWith('v')) return 'release'
    return 'feature'
  }

  private async getAheadBehind(branch: string, mainSha: string): Promise<{ ahead: number; behind: number }> {
    try {
      const aheadResult = await execAsync(`git rev-list --count ${mainSha}..${branch}`, {
        cwd: this.repoPath
      })
      const behindResult = await execAsync(`git rev-list --count ${branch}..${mainSha}`, {
        cwd: this.repoPath
      })
      return {
        ahead: parseInt(aheadResult.stdout.trim()),
        behind: parseInt(behindResult.stdout.trim())
      }
    } catch {
      return { ahead: 0, behind: 0 }
    }
  }

  private hashContent(content: IdiomarkFileContent): string {
    const str = JSON.stringify(content)
    return this.simpleHash(str)
  }

  private simpleHash(str: string): string {
    let hash = 0
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash = hash & hash // Convert to 32-bit integer
    }
    return hash.toString(16)
  }

  private escapeMessage(message: string): string {
    return message.replace(/"/g, '').replace(/"/g, '').replace(/"/g, '')
  }

  private configureRepo(): Promise<void> {
    // Configure git user
    await execAsync('git config user.name "Idiomark"', {
      cwd: this.repoPath
    })
    await execAsync('git config user.email "idiomark@protocol.dev"', {
      cwd: this.repoPath
    })

    // Create .gitignore
    const gitignore = join(this.repoPath, '.gitignore')
    await Bun.write(gitignore, '*.log\n*.tmp')
  }

  private parseStatus(output: string): GitStatus {
    const lines = output.split('\n').filter(l => l.trim().length > 0)
    const status: GitStatus = {
      clean: true,
      staged: [],
      unstaged: [],
      untracked: []
    }

    for (const line of lines) {
      if (line.startsWith('?? ')) {
        status.untracked.push(line.substring(3))
      } else if (line.includes('M')) {
        status.clean = false
        status.staged.push(line.substring(3))
      } else {
        status.clean = false
        status.unstaged.push(line.substring(3))
      }
    }

    return status
  }
}

// ============================================================================
// Version Control Manager
// ============================================================================

/**
 * Version control manager for Idiomark files
 */
export class VersionControl {
  private readonly baseRepoPath: string

  constructor(baseRepoPath: string = './idiomark-repos') {
    this.baseRepoPath = baseRepoPath
  }

  /**
   * Get or create repository for a file
   */
  async getRepository(fileId: string): Promise<GitRepository> {
    const repoPath = join(this.baseRepoPath, fileId)

    // Check if repo exists
    try {
      const gitPath = join(repoPath, '.git')
      await Bun.file(gitPath).catch(() => null)

      if (!gitPath) {
        await Bun.mkdir(repoPath, { recursive: true })
        const repo = new GitRepository(repoPath)
        await repo.init()
        return repo
      }

      return new GitRepository(repoPath)
    } catch {
      // Create fresh repo
      await Bun.mkdir(repoPath, { recursive: true })
      const repo = new GitRepository(repoPath)
      await repo.init()
      return repo
    }
  }

  /**
   * Commit a new version of a Idiomark file
   */
  async commitVersion(
    fileId: string,
    content: IdiomarkFileContent,
    message: string,
    author: CommitAuthor
  ): Promise<Commit> {
    const repo = await this.getRepository(fileId)
    return await repo.commit(content, message, author)
  }

  /**
   * Get version history for a file
   */
  async getHistory(
    fileId: string,
    options: HistoryOptions = {}
  ): Promise<Commit[]> {
    const repo = await this.getRepository(fileId)
    return await repo.getHistory(fileId, options)
  }

  /**
   * Get a specific version
   */
  async getVersion(fileId: string, sha: string): Promise<Commit> {
    const repo = await this.getRepository(fileId)
    return await repo.getCommit(sha)
  }

  /**
   * Create a branch
   */
  async createBranch(
    fileId: string,
    branchName: string,
    startPoint?: string
  ): Promise<void> {
    const repo = await this.getRepository(fileId)
    await repo.createBranch(branchName, startPoint)
  }

  /**
   * List branches for a file
   */
  async listBranches(fileId: string): Promise<Branch[]> {
    const repo = await this.getRepository(fileId)
    return await repo.listBranches()
  }

  /**
   * Checkout a version/branch
   */
  async checkout(fileId: string, branchOrSha: string): Promise<void> {
    const repo = await this.getRepository(fileId)
    await repo.checkout(branchOrSha)
  }

  /**
   * Get repository status
   */
  async getStatus(fileId: string): Promise<GitStatus> {
    const repo = await this.getRepository(fileId)
    return await repo.status()
  }

  /**
   * Delete repository
   */
  async deleteRepository(fileId: string): Promise<boolean> {
    const repoPath = join(this.baseRepoPath, fileId)
    try {
      await Bun.rm(repoPath, { recursive: true })
      return true
    } catch {
      return false
    }
  }
}

// ============================================================================
// Git Status Types
// ============================================================================

/**
 * Git repository status
 */
export interface GitStatus {
  /** Working tree is clean */
  clean: boolean

  /** Staged changes */
  staged: string[]

  /** Unstaged changes */
  unstaged: string[]

  /** Untracked files */
  untracked: string[]
}

// ============================================================================
// Factory Functions
// ============================================================================

/**
 * Create a version control manager
 */
export async function createVersionControl(
  basePath?: string
): Promise<VersionControl> {
  const path = basePath || './idiomark-repos'

  // Ensure base directory exists
  await Bun.mkdir(path, { recursive: true })

  return new VersionControl(path)
}
