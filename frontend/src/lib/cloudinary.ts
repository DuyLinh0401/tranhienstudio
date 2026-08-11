/**
 * Utility helper for Cloudinary CDN Dynamic Image Transformations
 * Converts raw Cloudinary URLs into responsive, highly-optimized, un-distorted WebP/AVIF images.
 */

interface CloudinaryOptions {
  width?: number;
  height?: number;
  quality?: 'auto' | 'good' | 'eco' | 'low';
  crop?: 'fill' | 'fit' | 'limit' | 'scale' | 'thumb';
  gravity?: 'auto' | 'center' | 'faces';
}

export function getOptimizedImageUrl(
  url: string | undefined | null,
  options: CloudinaryOptions = {}
): string {
  if (!url) return '';

  // If it's a Cloudinary URL, inject Cloudinary CDN transformation params
  if (url.includes('cloudinary.com') && url.includes('/upload/')) {
    const {
      width,
      height,
      quality = 'auto',
      crop = 'fill',
      gravity = 'auto',
    } = options;

    const params: string[] = ['f_auto', `q_${quality}`];

    if (crop) params.push(`c_${crop}`);
    if (gravity && crop === 'fill') params.push(`g_${gravity}`);
    if (width) params.push(`w_${width}`);
    if (height) params.push(`h_${height}`);

    const transformString = params.join(',');

    // Insert transformations after '/upload/'
    return url.replace('/upload/', `/upload/${transformString}/`);
  }

  // Return original URL for external links
  return url;
}
