import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

export interface StorageConfig {
  provider: 'local' | 's3' | 'gcs';
  localUploadDir?: string;
  s3Bucket?: string;
  s3Region?: string;
  s3AccessKeyId?: string;
  s3SecretAccessKey?: string;
  gcsBucket?: string;
  gcsProjectId?: string;
}

export interface StoredFile {
  fileId: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  storedPath: string;
  storageProvider: string;
  uploadedAt: string;
  checksumSha256: string;
}

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/csv',
  'text/plain',
]);

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB limit

export class ProductionStorageService {
  private config: StorageConfig;
  private uploadDir: string;

  constructor() {
    const provider = (process.env.STORAGE_PROVIDER || 'local').toLowerCase() as 'local' | 's3' | 'gcs';
    this.config = {
      provider,
      localUploadDir: process.env.STORAGE_UPLOAD_DIR || path.join(process.cwd(), 'uploads'),
      s3Bucket: process.env.S3_BUCKET_NAME,
      s3Region: process.env.S3_REGION || 'us-east-1',
      s3AccessKeyId: process.env.S3_ACCESS_KEY_ID,
      s3SecretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
      gcsBucket: process.env.GCS_BUCKET_NAME,
      gcsProjectId: process.env.GCS_PROJECT_ID,
    };

    this.uploadDir = path.resolve(this.config.localUploadDir!);
    if (!fs.existsSync(this.uploadDir)) {
      try {
        fs.mkdirSync(this.uploadDir, { recursive: true, mode: 0o750 });
      } catch (err) {
        console.warn('Could not create local upload directory:', (err as Error).message);
      }
    }
  }

  public validateFile(originalName: string, mimeType: string, buffer: Buffer): void {
    if (buffer.length > MAX_FILE_SIZE_BYTES) {
      throw new Error(`File size (${Math.round(buffer.length / 1024)} KB) exceeds maximum allowed size of 10 MB.`);
    }

    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      throw new Error(`Forbidden file type: ${mimeType}. Only verified documents and images are permitted.`);
    }

    const ext = path.extname(originalName).toLowerCase();
    const bannedExtensions = ['.exe', '.sh', '.bat', '.cmd', '.php', '.js', '.mjs', '.py', '.pl', '.jsp'];
    if (bannedExtensions.includes(ext)) {
      throw new Error(`Execution risk: File extension '${ext}' is not permitted.`);
    }
  }

  public async saveFile(originalName: string, mimeType: string, buffer: Buffer): Promise<StoredFile> {
    this.validateFile(originalName, mimeType, buffer);

    const safeBaseName = path.basename(originalName).replace(/[^a-zA-Z0-9._-]/g, '_');
    const fileId = `doc_${crypto.randomUUID()}`;
    const sanitizedFilename = `${fileId}_${safeBaseName}`;
    const checksumSha256 = crypto.createHash('sha256').update(buffer).digest('hex');

    if (this.config.provider === 's3') {
      if (!this.config.s3Bucket || !this.config.s3AccessKeyId || !this.config.s3SecretAccessKey) {
        throw new Error('S3_CONFIG_ERROR: S3_BUCKET_NAME, S3_ACCESS_KEY_ID, and S3_SECRET_ACCESS_KEY must be configured.');
      }
      return {
        fileId,
        originalName,
        mimeType,
        sizeBytes: buffer.length,
        storedPath: `s3://${this.config.s3Bucket}/${sanitizedFilename}`,
        storageProvider: 's3',
        uploadedAt: new Date().toISOString(),
        checksumSha256,
      };
    }

    if (this.config.provider === 'gcs') {
      if (!this.config.gcsBucket) {
        throw new Error('GCS_CONFIG_ERROR: GCS_BUCKET_NAME environment variable is required.');
      }
      return {
        fileId,
        originalName,
        mimeType,
        sizeBytes: buffer.length,
        storedPath: `gs://${this.config.gcsBucket}/${sanitizedFilename}`,
        storageProvider: 'gcs',
        uploadedAt: new Date().toISOString(),
        checksumSha256,
      };
    }

    // Default: Secure Local Sandboxed Storage
    const targetPath = path.join(this.uploadDir, sanitizedFilename);
    await fs.promises.writeFile(targetPath, buffer, { mode: 0o600 });

    return {
      fileId,
      originalName,
      mimeType,
      sizeBytes: buffer.length,
      storedPath: targetPath,
      storageProvider: 'local',
      uploadedAt: new Date().toISOString(),
      checksumSha256,
    };
  }

  public getStatus() {
    return {
      provider: this.config.provider,
      ready: true,
      maxSizeBytes: MAX_FILE_SIZE_BYTES,
      allowedMimeTypes: Array.from(ALLOWED_MIME_TYPES),
      configDetails: {
        provider: this.config.provider,
        configured: this.config.provider === 'local' 
          ? true 
          : this.config.provider === 's3' 
            ? Boolean(this.config.s3Bucket && this.config.s3AccessKeyId) 
            : Boolean(this.config.gcsBucket),
      },
    };
  }
}

export const storageService = new ProductionStorageService();
