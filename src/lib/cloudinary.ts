import crypto from "node:crypto";
import { v2 as cloudinary } from "cloudinary";

type CloudinaryResourceType = "image" | "video";

function getCredentials() {
  let cloudName = process.env.CLOUDINARY_CLOUD_NAME || "";
  let apiKey = process.env.CLOUDINARY_API_KEY || "";
  let apiSecret = process.env.CLOUDINARY_API_SECRET || "";

  if ((!cloudName || !apiKey || !apiSecret) && process.env.CLOUDINARY_URL) {
    try {
      const parsed = new URL(process.env.CLOUDINARY_URL);
      cloudName = cloudName || parsed.hostname;
      apiKey = apiKey || decodeURIComponent(parsed.username);
      apiSecret = apiSecret || decodeURIComponent(parsed.password);
    } catch {
      // ignore invalid CLOUDINARY_URL
    }
  }

  return { cloudName, apiKey, apiSecret };
}

export function isCloudinaryConfigured(): boolean {
  const { cloudName, apiKey, apiSecret } = getCredentials();
  return Boolean(cloudName && apiKey && apiSecret);
}

function getConfiguredCloudinary() {
  const { cloudName, apiKey, apiSecret } = getCredentials();
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary belum dikonfigurasi. Isi CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, dan CLOUDINARY_API_SECRET di .env."
    );
  }
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
  return { cloudinary, cloudName, apiKey, apiSecret };
}

export function createSignedCloudinaryUpload(params: {
  capsuleId: string;
  purpose: "cover" | "gallery" | "audio";
}) {
  const { cloudName, apiKey, apiSecret } = getConfiguredCloudinary();
  const resourceType: CloudinaryResourceType =
    params.purpose === "audio" ? "video" : "image";
  const folder = `timecapsule/capsules/${params.capsuleId}`;
  const publicId = `${params.purpose}-${crypto.randomUUID()}`;
  const timestamp = Math.floor(Date.now() / 1000);

  const signature = cloudinary.utils.api_sign_request(
    {
      folder,
      public_id: publicId,
      timestamp,
    },
    apiSecret
  );

  return {
    provider: "cloudinary" as const,
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
    cloudName,
    apiKey,
    timestamp,
    signature,
    folder,
    publicId,
    resourceType,
    objectKey: `${resourceType}:${folder}/${publicId}`,
  };
}

function parseObjectKey(objectKey: string): {
  resourceType: CloudinaryResourceType;
  publicId: string;
} {
  if (objectKey.startsWith("video:")) {
    return { resourceType: "video", publicId: objectKey.slice("video:".length) };
  }
  if (objectKey.startsWith("image:")) {
    return { resourceType: "image", publicId: objectKey.slice("image:".length) };
  }
  return { resourceType: "image", publicId: objectKey };
}

export async function deleteCloudinaryObject(
  objectKey: string | null | undefined
): Promise<void> {
  if (!objectKey || !isCloudinaryConfigured()) return;
  try {
    getConfiguredCloudinary();
    const { resourceType, publicId } = parseObjectKey(objectKey);
    await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
      invalidate: true,
    });
  } catch (err) {
    console.error(`[Cloudinary] Gagal menghapus objek ${objectKey}:`, err);
  }
}

export async function deleteCloudinaryObjects(
  objectKeys: Array<string | null | undefined>
): Promise<{ deletedCount: number }> {
  const validKeys = Array.from(
    new Set(objectKeys.filter((k): k is string => Boolean(k && k.trim())))
  );

  if (validKeys.length === 0 || !isCloudinaryConfigured()) {
    return { deletedCount: 0 };
  }

  getConfiguredCloudinary();

  const grouped: Record<CloudinaryResourceType, string[]> = {
    image: [],
    video: [],
  };

  for (const key of validKeys) {
    const parsed = parseObjectKey(key);
    grouped[parsed.resourceType].push(parsed.publicId);
  }

  let deletedCount = 0;

  for (const resourceType of ["image", "video"] as const) {
    const ids = grouped[resourceType];
    for (let i = 0; i < ids.length; i += 100) {
      const chunk = ids.slice(i, i + 100);
      try {
        const res = (await cloudinary.api.delete_resources(chunk, {
          resource_type: resourceType,
          invalidate: true,
        })) as { deleted?: Record<string, string> };

        if (res?.deleted) {
          deletedCount += Object.values(res.deleted).filter(
            (v) => v === "deleted"
          ).length;
        }
      } catch (err) {
        console.error(
          `[Cloudinary] Gagal batch delete (${resourceType}):`,
          err
        );
      }
    }
  }

  return { deletedCount };
}

export interface CloudinaryListedObject {
  key: string;
  size: number;
  lastModified: Date | null;
}

export async function listCloudinaryObjects(
  prefix = "timecapsule/capsules/"
): Promise<CloudinaryListedObject[]> {
  getConfiguredCloudinary();
  const results: CloudinaryListedObject[] = [];

  for (const resourceType of ["image", "video"] as const) {
    let nextCursor: string | undefined;
    do {
      const res = (await cloudinary.api.resources({
        type: "upload",
        prefix,
        resource_type: resourceType,
        max_results: 500,
        next_cursor: nextCursor,
      })) as {
        resources?: Array<{
          public_id: string;
          bytes?: number;
          created_at?: string;
        }>;
        next_cursor?: string;
      };

      for (const item of res.resources ?? []) {
        results.push({
          key: `${resourceType}:${item.public_id}`,
          size: item.bytes ?? 0,
          lastModified: item.created_at ? new Date(item.created_at) : null,
        });
      }

      nextCursor = res.next_cursor;
    } while (nextCursor);
  }

  return results;
}
