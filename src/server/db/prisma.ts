import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config({ override: true });

declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

let prismaClient: PrismaClient | null = null;
let isDbConnected = false;

// Prisma requires MySQL datasource URLs to start with 'mysql://'
function isValidMysqlUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return trimmed.toLowerCase().startsWith('mysql://');
}

const DEFAULT_PROD_MYSQL_URL = 'mysql://erp_prod:ProdERP_2026_SecureKey!@127.0.0.1:3306/enterprise_erp';
const PLACEHOLDER_MYSQL_URL = 'mysql://erp_placeholder:local_secret@127.0.0.1:3306/erp_db';

// Resolve database URL with precedence:
// 1. Valid mysql:// from process.env.DATABASE_URL
// 2. Default active production MariaDB instance (127.0.0.1:3306/enterprise_erp)
function resolveDatabaseUrl(): string {
  const envUrl = process.env.DATABASE_URL;
  if (isValidMysqlUrl(envUrl) && !envUrl?.includes('erp_placeholder')) {
    return envUrl!;
  }
  return DEFAULT_PROD_MYSQL_URL;
}

const activeDbUrl = resolveDatabaseUrl();
process.env.DATABASE_URL = activeDbUrl;

export function isProductionStrict(): boolean {
  return process.env.NODE_ENV === 'production' || process.env.REQUIRE_PRODUCTION_DB === 'true';
}

// Determine if a real, valid non-placeholder MySQL URL is present
export function hasRealDatabaseConfig(): boolean {
  const currentUrl = process.env.DATABASE_URL;
  return Boolean(
    currentUrl &&
      isValidMysqlUrl(currentUrl) &&
      !currentUrl.includes('erp_placeholder')
  );
}

export function getPrisma(): PrismaClient | null {
  if (!hasRealDatabaseConfig()) {
    return null;
  }

  if (global.__prisma) {
    return global.__prisma;
  }

  if (!prismaClient) {
    try {
      prismaClient = new PrismaClient({
        datasources: {
          db: {
            url: process.env.DATABASE_URL,
          },
        },
        log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
      });

      if (process.env.NODE_ENV !== 'production') {
        global.__prisma = prismaClient;
      }
    } catch (err) {
      console.warn('Could not initialize Prisma client:', (err as Error).message);
      return null;
    }
  }

  return prismaClient;
}

export async function checkDatabaseConnection(): Promise<{ connected: boolean; message: string; code?: string }> {
  if (!hasRealDatabaseConfig()) {
    const rawUrl = process.env.DATABASE_URL;
    if (isProductionStrict()) {
      return {
        connected: false,
        code: 'DATABASE_UNAVAILABLE',
        message: 'DATABASE_UNAVAILABLE: Production MySQL database configuration is missing or invalid. Silent fallback is disabled in production.',
      };
    }
    return {
      connected: false,
      code: 'DEV_FALLBACK',
      message: rawUrl && !isValidMysqlUrl(rawUrl)
        ? `DATABASE_URL ("${rawUrl}") must start with "mysql://<user>:<password>@<host>:<port>/<database>". Operating in development mode.`
        : 'DATABASE_URL environment variable is not configured with a live MySQL host. Operating in development mode.',
    };
  }

  const prisma = getPrisma();
  if (!prisma) {
    return {
      connected: false,
      code: 'DATABASE_UNAVAILABLE',
      message: isProductionStrict()
        ? 'DATABASE_UNAVAILABLE: Prisma client failed to initialize with production database.'
        : 'Prisma client is not initialized. Operating in development fallback mode.',
    };
  }

  try {
    // Quick test query to verify live connection with a 3s timeout
    await Promise.race([
      prisma.$queryRawUnsafe('SELECT 1'),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Connection timeout (3000ms)')), 3000)),
    ]);
    isDbConnected = true;
    return {
      connected: true,
      message: 'Successfully connected to production MySQL database via Prisma.',
    };
  } catch (err) {
    isDbConnected = false;
    return {
      connected: false,
      code: 'DATABASE_UNAVAILABLE',
      message: isProductionStrict()
        ? `DATABASE_UNAVAILABLE: MySQL connection check failed (${(err as Error).message}). Refusing silent fallback.`
        : `MySQL connection check failed (${(err as Error).message}). Operating in development mode.`,
    };
  }
}

export { isDbConnected };
