'use client';

import { useCallback, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Modal } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { linkSchema, type LinkInput } from '@/schemas/link.schema';
import { createLink, updateLink } from '@/actions/link.actions';
import { useEditorStore } from '@/stores/editor-store';
import type { Link, LinkType } from '@/types/link';

interface LinkEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingLink: Link | null; // null = create mode, Link = edit mode
}

const LINK_TYPE_OPTIONS: { value: LinkType; label: string }[] = [
  { value: 'url', label: 'URL' },
  { value: 'social', label: 'Social Profile' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
  { value: 'location', label: 'Location' },
  { value: 'file', label: 'File' },
  { value: 'header', label: 'Header (no link)' },
];

export function LinkEditorModal({
  isOpen,
  onClose,
  editingLink,
}: LinkEditorModalProps) {
  const { toast } = useToast();
  const storeAddLink = useEditorStore((s) => s.addLink);
  const storeUpdateLink = useEditorStore((s) => s.updateLink);
  const isEditing = editingLink !== null;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<LinkInput>({
    resolver: zodResolver(linkSchema),
    defaultValues: {
      title: '',
      url: undefined,
      link_type: 'url',
      icon: undefined,
    },
  });

  const linkType = watch('link_type');

  // Reset form when modal opens/closes or editing link changes
  useEffect(() => {
    if (isOpen) {
      if (editingLink) {
        reset({
          title: editingLink.title,
          url: editingLink.url ?? undefined,
          link_type: editingLink.link_type,
          icon: editingLink.icon ?? undefined,
        });
      } else {
        reset({
          title: '',
          url: undefined,
          link_type: 'url',
          icon: undefined,
        });
      }
    }
  }, [isOpen, editingLink, reset]);

  const onSubmit = useCallback(
    async (data: LinkInput) => {
      try {
        const formData = new FormData();
        formData.set('title', data.title);
        formData.set('link_type', data.link_type);
        if (data.url) formData.set('url', data.url);
        if (data.icon) formData.set('icon', data.icon);

        if (isEditing && editingLink) {
          formData.set('id', editingLink.id);
          const result = await updateLink(formData);
          if (!result.success) {
            throw new Error(result.error);
          }
          if (result.data) {
            storeUpdateLink(editingLink.id, result.data);
          }
          toast('Link updated', 'success');
        } else {
          const result = await createLink(formData);
          if (!result.success) {
            throw new Error(result.error);
          }
          if (result.data) {
            storeAddLink(result.data);
          }
          toast('Link created', 'success');
        }

        onClose();
      } catch (err) {
        toast(
          err instanceof Error ? err.message : 'Something went wrong',
          'error'
        );
      }
    },
    [isEditing, editingLink, storeAddLink, storeUpdateLink, toast, onClose]
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Link' : 'Add Link'}
    >
      <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="space-y-4">
        {/* Title */}
        <Input
          id="link-title"
          label="Title"
          placeholder="My awesome link"
          error={errors.title?.message}
          {...register('title')}
        />

        {/* Link Type */}
        <div className="space-y-1.5">
          <label
            htmlFor="link-type"
            className="block text-sm font-medium text-gray-700"
          >
            Type
          </label>
          <select
            id="link-type"
            {...register('link_type')}
            className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-0"
          >
            {LINK_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {errors.link_type?.message ? (
            <p className="text-sm text-red-600">{errors.link_type.message}</p>
          ) : null}
        </div>

        {/* URL (not required for header type) */}
        {linkType !== 'header' ? (
          <Input
            id="link-url"
            label="URL"
            placeholder="https://example.com"
            error={errors.url?.message}
            {...register('url')}
          />
        ) : null}

        {/* Icon */}
        <Input
          id="link-icon"
          label="Icon (optional)"
          placeholder="e.g., instagram, youtube, globe"
          error={errors.icon?.message}
          {...register('icon')}
        />

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {isEditing ? 'Save Changes' : 'Add Link'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
