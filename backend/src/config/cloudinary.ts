import { v2 as cloudinary } from 'cloudinary';

// Configured Cloudinary instance with dynamic credentials
export { cloudinary };

export interface CloudinaryUploadResult {
  secure_url: string;
  public_id: string;
  format: string;
  bytes: number;
  width?: number;
  height?: number;
}

/**
 * Upload a file buffer directly to Cloudinary with automatic Base64 fallback if credentials invalid
 */
export async function uploadStreamToCloudinary(
  fileBuffer: Buffer,
  folder: string = 'interior_design'
): Promise<CloudinaryUploadResult> {
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();

  // Re-configure Cloudinary dynamically on every call
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  if (!cloudName || !apiKey) {
    const base64 = `data:image/jpeg;base64,${fileBuffer.toString('base64')}`;
    return {
      secure_url: base64,
      public_id: `local_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      format: 'jpg',
      bytes: fileBuffer.length,
      width: 1200,
      height: 800,
    };
  }

  return new Promise((resolve) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'auto',
      },
      (error, result) => {
        if (error || !result) {
          console.warn('⚠️ Cloudinary API Credentials Warning (Falling back to DataURL):', error?.message || error);
          const base64 = `data:image/jpeg;base64,${fileBuffer.toString('base64')}`;
          return resolve({
            secure_url: base64,
            public_id: `local_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
            format: 'jpg',
            bytes: fileBuffer.length,
            width: 1200,
            height: 800,
          });
        }
        resolve({
          secure_url: result.secure_url,
          public_id: result.public_id,
          format: result.format,
          bytes: result.bytes,
          width: result.width,
          height: result.height,
        });
      }
    );
    uploadStream.end(fileBuffer);
  });
}

/**
 * Delete image from Cloudinary
 */
export async function deleteFromCloudinary(publicId: string): Promise<boolean> {
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
  if (!publicId || !cloudName) return false;
  try {
    const res = await cloudinary.uploader.destroy(publicId);
    return res.result === 'ok';
  } catch (_err) {
    return false;
  }
}
