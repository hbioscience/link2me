'use client';

import { useRef, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Camera, Loader2, User } from 'lucide-react';
import Image from 'next/image';
import { useMediaUpload } from '@/hooks/use-media-upload';
import { useToast } from '@/components/ui/toast';
import { updateProfile } from '@/actions/profile.actions';
import { AVATAR_MAX_SIZE } from '@/lib/utils/constants';
import { transitions } from '@/lib/motion';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

interface AvatarUploadProps {
  currentAvatarUrl: string | null;
  userId: string;
}

export function AvatarUpload({ currentAvatarUrl, userId }: AvatarUploadProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentAvatarUrl);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { upload, isUploading } = useMediaUpload({ bucket: 'avatars' });
  const { toast } = useToast();

  const handleClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      // Validate file type
      if (!ALLOWED_TYPES.includes(file.type)) {
        toast('Please upload a JPG, PNG, WebP, or GIF image', 'error');
        return;
      }

      // Validate file size
      if (file.size > AVATAR_MAX_SIZE) {
        toast('Image must be smaller than 2MB', 'error');
        return;
      }

      // Create local preview
      const localPreview = URL.createObjectURL(file);
      setPreviewUrl(localPreview);

      try {
        const ext = file.name.split('.').pop() ?? 'jpg';
        const path = `${userId}/avatar-${Date.now()}.${ext}`;

        const publicUrl = await upload(file, path);

        // Update profile with new avatar URL
        const formData = new FormData();
        formData.set('avatar_url', publicUrl);

        const result = await updateProfile(formData);
        if (!result.success) {
          throw new Error(result.error);
        }

        setPreviewUrl(publicUrl);
        toast('Avatar updated successfully', 'success');
      } catch (err) {
        // Revert preview on error
        setPreviewUrl(currentAvatarUrl);
        toast(
          err instanceof Error ? err.message : 'Failed to upload avatar',
          'error'
        );
      } finally {
        // Clean up object URL
        URL.revokeObjectURL(localPreview);
        // Reset file input
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    },
    [userId, upload, toast, currentAvatarUrl]
  );

  return (
    <div className="flex flex-col items-center gap-3">
      <motion.button
        type="button"
        onClick={handleClick}
        disabled={isUploading}
        className="group relative h-24 w-24 overflow-hidden rounded-full border-2 border-gray-200 bg-gray-100 transition-colors hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        transition={transitions.fade}
      >
        {previewUrl ? (
          <Image
            src={previewUrl}
            alt="Avatar"
            fill
            className="object-cover"
            sizes="96px"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <User className="h-10 w-10 text-gray-400" />
          </div>
        )}

        {/* Upload overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/40">
          {isUploading ? (
            <Loader2 className="h-6 w-6 animate-spin text-white" />
          ) : (
            <Camera className="h-6 w-6 text-white opacity-0 transition-opacity group-hover:opacity-100" />
          )}
        </div>
      </motion.button>

      <input
        ref={fileInputRef}
        type="file"
        accept={ALLOWED_TYPES.join(',')}
        onChange={handleFileChange}
        className="hidden"
        aria-label="Upload avatar"
      />

      <p className="text-xs text-gray-500">
        {isUploading ? 'Uploading...' : 'Click to upload (max 2MB)'}
      </p>
    </div>
  );
}
