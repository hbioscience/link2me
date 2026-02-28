'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, LinkIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DragDropList } from '@/components/dashboard/drag-drop-list';
import { LinkEditorModal } from '@/components/dashboard/link-editor-modal';
import { UpgradePrompt } from '@/components/dashboard/upgrade-prompt';
import { useEditorStore } from '@/stores/editor-store';
import { variants, transitions } from '@/lib/motion';
import type { Link } from '@/types/link';

interface LinksEditorProps {
  profileId: string;
  initialLinks: Link[];
  maxLinks: number;
}

export function LinksEditor({
  profileId,
  initialLinks,
  maxLinks,
}: LinksEditorProps) {
  const links = useEditorStore((s) => s.links);
  const setLinks = useEditorStore((s) => s.setLinks);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<Link | null>(null);

  // Initialize store with server data
  useEffect(() => {
    setLinks(initialLinks);
  }, [initialLinks, setLinks]);

  const linkCount = links.length;
  const isAtLimit = linkCount >= maxLinks;

  const handleAddLink = useCallback(() => {
    setEditingLink(null);
    setIsModalOpen(true);
  }, []);

  const handleEditLink = useCallback((link: Link) => {
    setEditingLink(link);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setEditingLink(null);
  }, []);

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Links</h1>
          <p className="mt-1 text-sm text-gray-500">
            {linkCount}/{maxLinks === Infinity ? 'unlimited' : maxLinks} links
          </p>
        </div>
        <Button
          onClick={handleAddLink}
          disabled={isAtLimit}
          size="md"
        >
          <Plus className="mr-1.5 h-4 w-4" />
          Add Link
        </Button>
      </div>

      {/* Upgrade prompt when at limit */}
      {isAtLimit ? <UpgradePrompt /> : null}

      {/* Links List */}
      {linkCount > 0 ? (
        <DragDropList profileId={profileId} onEditLink={handleEditLink} />
      ) : (
        <motion.div
          className="rounded-lg border-2 border-dashed border-gray-200 bg-white p-12 text-center"
          initial={variants.fadeUp.initial}
          animate={variants.fadeUp.animate}
          transition={transitions.page}
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
            <LinkIcon className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-gray-900">
            No links yet
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            Add your first link to start building your profile.
          </p>
          <Button className="mt-6" onClick={handleAddLink}>
            <Plus className="mr-1.5 h-4 w-4" />
            Add your first link
          </Button>
        </motion.div>
      )}

      {/* Add/Edit Modal */}
      <LinkEditorModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        editingLink={editingLink}
      />
    </>
  );
}
