'use client';

import { useCallback } from 'react';
import {
  DragDropContext,
  Droppable,
  Draggable,
  type DropResult,
} from '@hello-pangea/dnd';
import { useToast } from '@/components/ui/toast';
import { reorderLinks } from '@/actions/link.actions';
import { useEditorStore } from '@/stores/editor-store';
import { LinkCard } from '@/components/dashboard/link-card';
import type { Link } from '@/types/link';

interface DragDropListProps {
  profileId: string;
  onEditLink: (link: Link) => void;
}

export function DragDropList({ profileId, onEditLink }: DragDropListProps) {
  const links = useEditorStore((s) => s.links);
  const storeReorderLinks = useEditorStore((s) => s.reorderLinks);
  const { toast } = useToast();

  const handleDragEnd = useCallback(
    async (result: DropResult) => {
      const { source, destination } = result;

      // Dropped outside the list
      if (!destination) return;

      // No movement
      if (source.index === destination.index) return;

      // Optimistic update in store
      storeReorderLinks(source.index, destination.index);

      // Get the new order of IDs after reorder
      const reordered = [...links];
      const [removed] = reordered.splice(source.index, 1);
      if (removed) {
        reordered.splice(destination.index, 0, removed);
      }
      const orderedIds = reordered.map((link) => link.id);

      try {
        const result = await reorderLinks(profileId, orderedIds);
        if (!result.success) {
          throw new Error(result.error);
        }
      } catch (err) {
        // Revert on failure
        storeReorderLinks(destination.index, source.index);
        toast(
          err instanceof Error ? err.message : 'Failed to reorder links',
          'error'
        );
      }
    },
    [links, profileId, storeReorderLinks, toast]
  );

  return (
    <DragDropContext onDragEnd={(r) => void handleDragEnd(r)}>
      <Droppable droppableId="links-list">
        {(provided) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className="space-y-2"
          >
            {links.map((link, index) => (
              <Draggable key={link.id} draggableId={link.id} index={index}>
                {(dragProvided) => (
                  <div
                    ref={dragProvided.innerRef}
                    {...dragProvided.draggableProps}
                  >
                    <LinkCard
                      link={link}
                      onEdit={onEditLink}
                      dragHandleProps={
                        (dragProvided.dragHandleProps ?? undefined) as unknown as Record<string, unknown> | undefined
                      }
                    />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
}
