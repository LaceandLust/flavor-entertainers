import { supabase } from './supabase';

export interface ImageUploadResult {
  success: boolean;
  url?: string;
  error?: string;
}

export async function uploadPerformerImage(
  file: File, 
  performerId: string, 
  imageType: 'profile' | 'gallery' = 'profile'
): Promise<ImageUploadResult> {
  try {
    // Generate unique filename
    const fileExt = file.name.split('.').pop();
    const fileName = `${performerId}/${imageType}_${Date.now()}.${fileExt}`;

    // Upload to Supabase storage
    const { data, error } = await supabase.storage
      .from('performer_images')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      console.error('Upload error:', error);
      return { success: false, error: error.message };
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('performer_images')
      .getPublicUrl(fileName);

    return { 
      success: true, 
      url: urlData.publicUrl 
    };

  } catch (error) {
    console.error('Upload failed:', error);
    return { 
      success: false, 
      error: 'Upload failed: ' + (error as Error).message 
    };
  }
}

export async function deletePerformerImage(imageUrl: string): Promise<boolean> {
  try {
    // Extract filename from URL
    const fileName = imageUrl.split('/').pop();
    if (!fileName) return false;

    const { error } = await supabase.storage
      .from('performer_images')
      .remove([fileName]);

    return !error;
  } catch (error) {
    console.error('Delete failed:', error);
    return false;
  }
}

// Helper function to get optimized image URL
export function getOptimizedImageUrl(url: string, width = 400, height = 500): string {
  if (url.includes('supabase')) {
    return `${url}?width=${width}&height=${height}&resize=cover&quality=80`;
  }
  return url;
}