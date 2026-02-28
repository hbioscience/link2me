'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Globe, EyeOff } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { updateProfile } from '@/actions/profile.actions';
import { transitions } from '@/lib/motion';

interface PublishToggleProps {
  isPublished: boolean;
}

export function PublishToggle({ isPublished: initialPublished }: PublishToggleProps) {
  const [published, setPublished] = useState(initialPublished);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const { toast } = useToast();

  const handleToggle = useCallback(() => {
    if (published) {
      // Show confirmation before unpublishing
      setShowConfirm(true);
    } else {
      void performToggle(true);
    }
  }, [published]);

  const performToggle = useCallback(
    async (newState: boolean) => {
      setIsUpdating(true);
      try {
        const formData = new FormData();
        formData.set('is_published', String(newState));

        const result = await updateProfile(formData);
        if (!result.success) {
          throw new Error(result.error);
        }

        setPublished(newState);
        setShowConfirm(false);
        toast(
          newState ? 'Profile is now live!' : 'Profile is now hidden',
          'success'
        );
      } catch (err) {
        toast(
          err instanceof Error ? err.message : 'Failed to update',
          'error'
        );
      } finally {
        setIsUpdating(false);
      }
    },
    [toast]
  );

  return (
    <>
      <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-4">
        <div className="flex items-center gap-3">
          {published ? (
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100">
              <Globe className="h-4 w-4 text-green-600" />
            </div>
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100">
              <EyeOff className="h-4 w-4 text-gray-500" />
            </div>
          )}
          <div>
            <p className="text-sm font-medium text-gray-900">
              {published ? 'Published' : 'Draft'}
            </p>
            <p className="text-xs text-gray-500">
              {published
                ? 'Your profile is visible to everyone'
                : 'Your profile is hidden from visitors'}
            </p>
          </div>
        </div>

        <motion.button
          type="button"
          role="switch"
          aria-checked={published}
          aria-label={published ? 'Unpublish profile' : 'Publish profile'}
          onClick={handleToggle}
          disabled={isUpdating}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
            published ? 'bg-green-500' : 'bg-gray-300'
          }`}
          transition={transitions.fade}
        >
          <motion.span
            className="pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm ring-0"
            animate={{ x: published ? 20 : 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          />
        </motion.button>
      </div>

      <Modal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        title="Unpublish profile?"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            This will hide your profile from visitors. Anyone with your link
            will see a &ldquo;page not found&rdquo; message until you publish again.
          </p>
          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => setShowConfirm(false)}
              disabled={isUpdating}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              isLoading={isUpdating}
              onClick={() => void performToggle(false)}
            >
              Unpublish
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
