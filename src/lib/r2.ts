import {
  DeleteObjectCommand,
  DeleteObjectsCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

let cachedClient: S3Client | null = null;

export function isR2Configured(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_BUCKET_NAME &&
      process.env.R2_PUBLIC_BASE_URL
  );
}

function getR2Client(): S3Client {
  if (!isR2Configured()) {
    throw new Error(
      "Cloudflare R2 belum dikonfigurasi. Isi R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, dan R2_PUBLIC_BASE_URL di .env."
    );
  }

  if (!cachedClient) {
    cachedClient = new S3Client({
      region: "auto",
      endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID!,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
      },
    });
  }

  return cachedClient;
}

function getBucketName(): string {
  return process.env.R2_BUCKET_NAME!;
}

export function buildR2PublicUrl(objectKey: string): string {
  const base = (process.env.R2_PUBLIC_BASE_URL || "").replace(/\/+$/, "");
  return `${base}/${objectKey}`;
}

export async function createPresignedPutUrl(params: {
  objectKey: string;
  contentType: string;
  contentLength: number;
  expiresInSeconds?: number;
}): Promise<{ uploadUrl: string; publicUrl: string; objectKey: string }> {
  const client = getR2Client();
  const command = new PutObjectCommand({
    Bucket: getBucketName(),
    Key: params.objectKey,
    ContentType: params.contentType,
    ContentLength: params.contentLength,
  });

  const uploadUrl = await getSignedUrl(client, command, {
    expiresIn: params.expiresInSeconds ?? 300,
  });

  return {
    uploadUrl,
    publicUrl: buildR2PublicUrl(params.objectKey),
    objectKey: params.objectKey,
  };
}

export async function deleteR2Object(objectKey: string | null | undefined): Promise<void> {
  if (!objectKey || !isR2Configured()) return;
  try {
    const client = getR2Client();
    await client.send(
      new DeleteObjectCommand({
        Bucket: getBucketName(),
        Key: objectKey,
      })
    );
  } catch (err) {
    console.error(`[R2] Gagal menghapus objek ${objectKey}:`, err);
  }
}

export async function deleteR2Objects(
  objectKeys: Array<string | null | undefined>
): Promise<{ deletedCount: number }> {
  const validKeys = Array.from(
    new Set(objectKeys.filter((k): k is string => Boolean(k && k.trim())))
  );

  if (validKeys.length === 0 || !isR2Configured()) {
    return { deletedCount: 0 };
  }

  const client = getR2Client();
  let deletedCount = 0;

  // S3 DeleteObjects mendukung maksimal 1000 key per request
  for (let i = 0; i < validKeys.length; i += 1000) {
    const chunk = validKeys.slice(i, i + 1000);
    try {
      const res = await client.send(
        new DeleteObjectsCommand({
          Bucket: getBucketName(),
          Delete: {
            Objects: chunk.map((Key) => ({ Key })),
            Quiet: true,
          },
        })
      );
      deletedCount += chunk.length - (res.Errors?.length ?? 0);
    } catch (err) {
      console.error("[R2] Gagal batch delete objek:", err);
    }
  }

  return { deletedCount };
}

export interface R2ListedObject {
  key: string;
  size: number;
  lastModified: Date | null;
}

export async function listR2Objects(prefix = "capsules/"): Promise<R2ListedObject[]> {
  const client = getR2Client();
  const results: R2ListedObject[] = [];
  let continuationToken: string | undefined;

  do {
    const res = await client.send(
      new ListObjectsV2Command({
        Bucket: getBucketName(),
        Prefix: prefix,
        ContinuationToken: continuationToken,
      })
    );

    for (const item of res.Contents ?? []) {
      if (item.Key) {
        results.push({
          key: item.Key,
          size: item.Size ?? 0,
          lastModified: item.LastModified ?? null,
        });
      }
    }

    continuationToken = res.IsTruncated ? res.NextContinuationToken : undefined;
  } while (continuationToken);

  return results;
}
