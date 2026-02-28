'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  GripVertical,
  Pencil,
  Trash2,
  MousePointerClick,
} from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { deleteLink, toggleLink } from '@/actions/link.actions';
import { useEditorStore } from '@/stores/editor-store';
import { transitions } from '@/lib/motion';
import type { Link } from '@/types/link';

interface LinkCardProps {
  link: Link;
  onEdit: (link: Link) => void;
  dragHandleProps?: Record<string, unknown>;
}

export function LinkCard({ link, onEdit, dragHandleProps }: LinkCardProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const { toast } = useToast();
  const storeRemoveLink = useEditorStore((s) => s.removeLink);
  const storeToggleLink = useEditorStore((s) => s.toggleLink);

  const handleDelete = useCallback(async () => {
    setIsDeleting(true);
    try {
      const result = await deleteLink(link.id);
      if (!result.success) {
        throw new Error(result.error);
      }
      storeRemoveLink(link.id);
      setShowDeleteConfirm(false);
      toast('Link deleted', 'success');
    } catch (err) {
      toast(
        err instanceof Error ? err.message : 'Failed to delete link',
        'error'
      );
    } finally {
      setIsDeleting(false);
    }
  }, [link.id, storeRemoveLink, toast]);

  const handleToggle = useCallback(async () => {
    setIsToggling(true);
    // Optimistic update
    storeToggleLink(link.id);

    try {
      const result = await toggleLink(link.id);
      if (!result.success) {
        // Revert on failure
        storeToggleLink(link.id);
        throw new Error(result.error);
      }
    } catch (err) {
      toast(
        err instanceof Error ? err.message : 'Failed to toggle link',
        'error'
      );
    } finally {
      setIsToggling(false);
    }
  }, [link.id, storeToggleLink, toast]);

  const truncatedUrl = link.url
    ? link.url.replace(/^https?:\/\//, '').slice(0, 40) +
      (link.url.replace(/^https?:\/\//, '').length > 40 ? '...' : '')
    : null;

  return (
    <>
      <motion.div
        className={`group flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3 transition-shadow hover:shadow-sm ${
          !link.is_active ? 'opacity-50' : ''
        }`}
        layout
        transition={transitions.fade}
      >
        {/* Drag handle */}
        <div
          {...dragHandleProps}
          className="flex cursor-grab items-center text-gray-400 hover:text-gray-600 active:cursor-grabbing"
          aria-label="Drag to reorder"
        >
          <GripVertical className="h-5 w-5" />
        </div>

        {/* Link info */}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-gray-900">
            {link.title}
          </p>
          {truncatedUrl ? (
            <p className="truncate text-xs text-gray-500">{truncatedUrl}</p>
          ) : null}
        </div>

        {/* Click count badge */}
        {link.click_count > 0 ? (
          <div className="flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5">
            <MousePointerClick className="h-3 w-3 text-gray-500" />
            <span className="text-xs font-medium text-gray-600">
              {link.click_count}
            </span>
          </div>
        ) : null}

        {/* Actions */}
        <div className="flex items-center gap-1">
          {/* Active toggle */}
          <button
            type="button"
            role="switch"
            aria-checked={link.is_active}
            aria-label={link.is_active ? 'Deactivate link' : 'Activate link'}
            onClick={() => void handleToggle()}
            disabled={isToggling}
            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-1 disabled:cursor-not-allowed ${
              link.is_active ? 'bg-green-500' : 'bg-gray-300'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                link.is_active ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </button>

          {/* Edit button */}
          <button
            type="button"
            onClick={() => onEdit(link)}
            className="rounded-md p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
            aria-label="Edit link"
          >
            <Pencil className="h-4 w-4" />
          </button>

          {/* Delete button */}
          <button
            type="button"
            onClick={() => setShowDeleteConfirm(true)}
            className="rounded-md p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
            aria-label="Delete link"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </motion.div>

      {/* Delete confirmation modal */}
      <Modal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        title="Delete link?"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Are you sure you want to delete &ldquo;{link.title}&rdquo;? This
            action cannot be undone.
          </p>
          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => setShowDeleteConfirm(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              isLoading={isDeleting}
              onClick={() => void handleDelete()}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
