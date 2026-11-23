/**
 * Fastify Type Declarations
 *
 * Global type declarations for Fastify plugins and extensions
 */

import 'fastify'
import '@fastify/jwt'
import { FastifyReply } from 'fastify'

declare module 'fastify' {
  interface FastifyRequest {
    cookies: {
      [key: string]: string | undefined
    }
    /**
     * Authenticated user payload from JWT session token
     * Set by requireAuth middleware
     */
    user?: {
      userId: string
      email: string
      oauthProvider?: string
      iat?: number
      exp?: number
    }
    /**
     * Service token payload from JWT service token
     * Set by requireServiceAuth middleware
     */
    service?: {
      serviceId: string
      type: 'service'
      iat?: number
      exp?: number
    }
  }

  interface FastifyReply {
    cookie(name: string, value: string, options?: {
      httpOnly?: boolean
      secure?: boolean
      sameSite?: 'strict' | 'lax' | 'none'
      maxAge?: number
      path?: string
      domain?: string
    }): FastifyReply

    clearCookie(name: string, options?: {
      path?: string
      domain?: string
    }): FastifyReply
  }
}

declare module 'ioredis-mock' {
  import { Redis } from 'ioredis'
  const RedisMock: new () => Redis
  export default RedisMock
}
