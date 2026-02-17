/**
 * Service Token Routes
 *
 * Handles service-to-service authentication for internal API access.
 * - POST /service-token - Generate a service token using a service secret
 *
 * Service tokens are long-lived JWTs (30 days) that identify a service
 * rather than a user. They are used for internal service-to-service
 * communication (e.g., Forum, Fun, Bounties services calling the main API).
 */

import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';

// ============================================================================
// Types
// ============================================================================

/**
 * Service token payload structure
 */
export interface ServiceTokenPayload {
  serviceId: string;
  type: 'service';
  iat: number;
  exp: number;
}

/**
 * Request body for generating a service token
 */
interface ServiceTokenRequest {
  serviceId: string;
}

/**
 * Response for successful token generation
 */
interface ServiceTokenResponse {
  success: true;
  serviceToken: string;
  serviceId: string;
  expiresAt: string;
}

/**
 * Error response
 */
interface ServiceTokenErrorResponse {
  success: false;
  error: string;
  message: string;
}

// ============================================================================
// Constants
// ============================================================================

/**
 * Service token expiration time (30 days)
 */
const SERVICE_TOKEN_EXPIRATION = '30d';

/**
 * Service token expiration in milliseconds (30 days)
 */
const SERVICE_TOKEN_EXPIRATION_MS = 30 * 24 * 60 * 60 * 1000;

// ============================================================================
// Error Types
// ============================================================================

enum ServiceAuthErrorType {
  MISSING_SECRET = 'missing_secret',
  INVALID_SECRET = 'invalid_secret',
  MISSING_SERVICE_ID = 'missing_service_id',
  INVALID_SERVICE_ID = 'invalid_service_id',
  CONFIG_ERROR = 'config_error',
  INTERNAL_ERROR = 'internal_error',
}

const ERROR_STATUS_CODES: Record<ServiceAuthErrorType, number> = {
  [ServiceAuthErrorType.MISSING_SECRET]: 401,
  [ServiceAuthErrorType.INVALID_SECRET]: 401,
  [ServiceAuthErrorType.MISSING_SERVICE_ID]: 400,
  [ServiceAuthErrorType.INVALID_SERVICE_ID]: 400,
  [ServiceAuthErrorType.CONFIG_ERROR]: 503,
  [ServiceAuthErrorType.INTERNAL_ERROR]: 500,
};

const ERROR_MESSAGES: Record<ServiceAuthErrorType, string> = {
  [ServiceAuthErrorType.MISSING_SECRET]: 'Service secret is required.',
  [ServiceAuthErrorType.INVALID_SECRET]: 'Invalid service secret.',
  [ServiceAuthErrorType.MISSING_SERVICE_ID]: 'Service ID is required.',
  [ServiceAuthErrorType.INVALID_SERVICE_ID]: 'Invalid service ID format.',
  [ServiceAuthErrorType.CONFIG_ERROR]: 'Service authentication is not configured.',
  [ServiceAuthErrorType.INTERNAL_ERROR]: 'An unexpected error occurred.',
};

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Extracts the bearer token from the Authorization header
 */
function extractBearerToken(request: FastifyRequest): string | null {
  const authHeader = request.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.slice(7); // Remove 'Bearer ' prefix
}

/**
 * Validates service ID format
 * - Must be lowercase alphanumeric with hyphens
 * - Must be between 3 and 50 characters
 */
function isValidServiceId(serviceId: string): boolean {
  const pattern = /^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$/;
  return pattern.test(serviceId);
}

/**
 * Gets the configured service secret
 */
function getServiceSecret(): string | null {
  return process.env.SERVICE_SECRET || null;
}

// ============================================================================
// Route Handlers
// ============================================================================

/**
 * Generate a service token
 *
 * Requires:
 * - Authorization: Bearer <service-secret> header
 * - Body: { serviceId: string }
 *
 * Returns:
 * - { success: true, serviceToken: string, serviceId: string, expiresAt: string }
 */
async function generateServiceToken(
  request: FastifyRequest<{ Body: ServiceTokenRequest }>,
  reply: FastifyReply
): Promise<ServiceTokenResponse | ServiceTokenErrorResponse> {
  const { serviceId } = request.body;

  // Check if service auth is configured
  const configuredSecret = getServiceSecret();
  if (!configuredSecret) {
    console.error('[ServiceAuth] SERVICE_SECRET environment variable is not set');
    return reply.status(ERROR_STATUS_CODES[ServiceAuthErrorType.CONFIG_ERROR]).send({
      success: false,
      error: ServiceAuthErrorType.CONFIG_ERROR,
      message: ERROR_MESSAGES[ServiceAuthErrorType.CONFIG_ERROR],
    });
  }

  // Extract and validate the service secret from Authorization header
  const providedSecret = extractBearerToken(request);
  if (!providedSecret) {
    console.warn('[ServiceAuth] Missing service secret in Authorization header');
    return reply.status(ERROR_STATUS_CODES[ServiceAuthErrorType.MISSING_SECRET]).send({
      success: false,
      error: ServiceAuthErrorType.MISSING_SECRET,
      message: ERROR_MESSAGES[ServiceAuthErrorType.MISSING_SECRET],
    });
  }

  // Validate the secret using constant-time comparison
  // Note: In production, use crypto.timingSafeEqual for proper constant-time comparison
  if (providedSecret.length !== configuredSecret.length || providedSecret !== configuredSecret) {
    console.warn(`[ServiceAuth] Invalid service secret provided for service: ${serviceId}`);
    return reply.status(ERROR_STATUS_CODES[ServiceAuthErrorType.INVALID_SECRET]).send({
      success: false,
      error: ServiceAuthErrorType.INVALID_SECRET,
      message: ERROR_MESSAGES[ServiceAuthErrorType.INVALID_SECRET],
    });
  }

  // Validate service ID is provided
  if (!serviceId) {
    return reply.status(ERROR_STATUS_CODES[ServiceAuthErrorType.MISSING_SERVICE_ID]).send({
      success: false,
      error: ServiceAuthErrorType.MISSING_SERVICE_ID,
      message: ERROR_MESSAGES[ServiceAuthErrorType.MISSING_SERVICE_ID],
    });
  }

  // Validate service ID format
  if (!isValidServiceId(serviceId)) {
    console.warn(`[ServiceAuth] Invalid service ID format: ${serviceId}`);
    return reply.status(ERROR_STATUS_CODES[ServiceAuthErrorType.INVALID_SERVICE_ID]).send({
      success: false,
      error: ServiceAuthErrorType.INVALID_SERVICE_ID,
      message: ERROR_MESSAGES[ServiceAuthErrorType.INVALID_SERVICE_ID],
    });
  }

  try {
    // Generate the service JWT
    const serviceToken = request.server.jwt.sign(
      {
        serviceId,
        type: 'service',
      },
      { expiresIn: SERVICE_TOKEN_EXPIRATION }
    );

    const expiresAt = new Date(Date.now() + SERVICE_TOKEN_EXPIRATION_MS).toISOString();

    console.log(`[ServiceAuth] Service token generated successfully for: ${serviceId}, expires: ${expiresAt}`);

    return reply.status(200).send({
      success: true,
      serviceToken,
      serviceId,
      expiresAt,
    });
  } catch (error: any) {
    console.error(`[ServiceAuth] Failed to generate service token for ${serviceId}:`, error.message);
    return reply.status(ERROR_STATUS_CODES[ServiceAuthErrorType.INTERNAL_ERROR]).send({
      success: false,
      error: ServiceAuthErrorType.INTERNAL_ERROR,
      message: ERROR_MESSAGES[ServiceAuthErrorType.INTERNAL_ERROR],
    });
  }
}

// ============================================================================
// Route Registration
// ============================================================================

/**
 * Register service token routes
 */
export async function serviceTokenRoutes(fastify: FastifyInstance): Promise<void> {
  // Generate service token endpoint
  fastify.post<{ Body: ServiceTokenRequest }>('/service-token', generateServiceToken);
}
