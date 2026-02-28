'use client';

import { useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';

interface UseMediaUploadOptions {
  bucket: string;
}

interface UseMediaUploadReturn {
  upload: (file: File, path: string) => Promise<string>;
  isUploading: boolean;
  progress: number;
  error: string | null;
}

export function useMediaUpload({ bucket }: UseMediaUploadOptions): UseMediaUploadReturn {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const upload = useCallback(
    async (file: File, path: string): Promise<string> => {
      setIsUploading(true);
      setProgress(0);
      setError(null);

      try {
        const supabase = createClient();

        // Simulate progress since Supabase JS doesn't expose upload progress
        setProgress(20);

        const { error: uploadError } = await supabase.storage
          .from(bucket)
          .upload(path, file, {
            cacheControl: '3600',
            upsert: true,
          });

        setProgress(80);

        if (uploadError) {
          throw new Error(uploadError.message);
        }

        const { data: urlData } = supabase.storage
          .from(bucket)
          .getPublicUrl(path);

        setProgress(100);

        return urlData.publicUrl;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Upload failed';
        setError(message);
        throw new Error(message);
      } finally {
        setIsUploading(false);
      }
    },
    [bucket]
  );

  return { upload, isUploading, progress, error };
}
