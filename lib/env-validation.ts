/**
 * Environment Variable Validation
 * 
 * This module validates that all required environment variables are set
 * and provides helpful error messages if they're missing.
 */

interface EnvConfig {
  DATABASE_URL: string
  ANTHROPIC_API_KEY?: string
  ANTHROPIC_MODEL: string
  EXA_API_KEY?: string
  USE_MOCK_APIS: string
  NEXT_PUBLIC_APP_URL?: string
}

class EnvValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'EnvValidationError'
  }
}

/**
 * Validates required environment variables
 * @throws {EnvValidationError} if required variables are missing
 */
export function validateEnv(): EnvConfig {
  const env = process.env
  const missing: string[] = []
  const useMock = env.USE_MOCK_APIS === 'true'

  // Always required
  if (!env.DATABASE_URL) {
    missing.push('DATABASE_URL')
  }

  // Required unless using mock mode
  if (!useMock) {
    if (!env.ANTHROPIC_API_KEY) {
      missing.push('ANTHROPIC_API_KEY (required when USE_MOCK_APIS=false)')
    }
    if (!env.EXA_API_KEY) {
      missing.push('EXA_API_KEY (required when USE_MOCK_APIS=false)')
    }
  }

  if (missing.length > 0) {
    const errorMessage = `
❌ Missing required environment variables:

${missing.map(v => `  - ${v}`).join('\n')}

Please set these environment variables in:
  - Local development: .env file
  - Vercel deployment: Dashboard > Settings > Environment Variables

See .env.example for reference.
See DEPLOYMENT.md for deployment instructions.
    `.trim()

    throw new EnvValidationError(errorMessage)
  }

  // Warn about missing optional variables
  if (!env.NEXT_PUBLIC_APP_URL && process.env.NODE_ENV === 'production') {
    console.warn('⚠️  NEXT_PUBLIC_APP_URL is not set. Some features may not work correctly.')
  }

  return {
    DATABASE_URL: env.DATABASE_URL!,
    ANTHROPIC_API_KEY: env.ANTHROPIC_API_KEY,
    ANTHROPIC_MODEL: env.ANTHROPIC_MODEL || 'claude-sonnet-4-5-20250929',
    EXA_API_KEY: env.EXA_API_KEY,
    USE_MOCK_APIS: env.USE_MOCK_APIS || 'false',
    NEXT_PUBLIC_APP_URL: env.NEXT_PUBLIC_APP_URL,
  }
}

/**
 * Get validated environment configuration
 * Only validates once and caches the result
 */
let cachedEnv: EnvConfig | null = null

export function getEnv(): EnvConfig {
  if (!cachedEnv) {
    cachedEnv = validateEnv()
  }
  return cachedEnv
}

/**
 * Check if running in production mode
 */
export function isProduction(): boolean {
  return process.env.NODE_ENV === 'production'
}

/**
 * Check if mock APIs are enabled
 */
export function isMockMode(): boolean {
  return process.env.USE_MOCK_APIS === 'true'
}

// Validate on module load in production
if (isProduction() && typeof window === 'undefined') {
  try {
    validateEnv()
    console.log('✅ Environment variables validated successfully')
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error))
    // Don't crash in production, but log the error
    if (process.env.NODE_ENV !== 'test') {
      console.error('⚠️  Application may not function correctly')
    }
  }
}
