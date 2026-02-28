'use client';

import { useState, useTransition } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserPlus, Trash2, Crown, Shield, Pencil, Eye } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { springs, variants } from '@/lib/motion';
import { createTeam, inviteMember, removeMember, updateMemberRole } from '@/actions/team.actions';
import type { Team, TeamMember, TeamRole } from '@/types/team';

interface TeamManagerProps {
  team: Team | null;
  members: TeamMember[];
  userId: string;
}

const roleConfig: Record<TeamRole, { label: string; color: string; icon: typeof Crown }> = {
  owner: { label: 'Owner', color: 'bg-purple-100 text-purple-700', icon: Crown },
  admin: { label: 'Admin', color: 'bg-blue-100 text-blue-700', icon: Shield },
  editor: { label: 'Editor', color: 'bg-green-100 text-green-700', icon: Pencil },
  viewer: { label: 'Viewer', color: 'bg-gray-100 text-gray-600', icon: Eye },
};

const assignableRoles: TeamRole[] = ['admin', 'editor', 'viewer'];

function RoleBadge({ role }: { role: TeamRole }) {
  const config = roleConfig[role];
  const Icon = config.icon;
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium', config.color)}>
      <Icon className="h-3 w-3" />
      {config.label}
    </span>
  );
}

export function TeamManager({ team, members, userId }: TeamManagerProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [teamName, setTeamName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<TeamRole>('viewer');

  const currentMember = members.find((m) => m.userId === userId);
  const isOwnerOrAdmin = currentMember?.role === 'owner' || currentMember?.role === 'admin';
  const isOwner = currentMember?.role === 'owner';

  const handleCreateTeam = () => {
    if (!teamName.trim()) return;
    setError(null);
    startTransition(async () => {
      const result = await createTeam(teamName.trim());
      if (!result.success) {
        setError(result.error ?? 'Failed to create team');
      } else {
        setTeamName('');
      }
    });
  };

  const handleInvite = () => {
    if (!inviteEmail.trim()) return;
    setError(null);
    startTransition(async () => {
      const result = await inviteMember(inviteEmail.trim(), inviteRole);
      if (!result.success) {
        setError(result.error ?? 'Failed to invite member');
      } else {
        setInviteEmail('');
        setInviteRole('viewer');
      }
    });
  };

  const handleRemove = (memberId: string) => {
    setError(null);
    startTransition(async () => {
      const result = await removeMember(memberId);
      if (!result.success) {
        setError(result.error ?? 'Failed to remove member');
      }
    });
  };

  const handleRoleChange = (memberId: string, role: TeamRole) => {
    setError(null);
    startTransition(async () => {
      const result = await updateMemberRole(memberId, role);
      if (!result.success) {
        setError(result.error ?? 'Failed to update role');
      }
    });
  };

  // No team yet — show creation form
  if (!team) {
    return (
      <motion.div
        className="rounded-xl border border-gray-200 bg-white p-8"
        initial={variants.fadeUp.initial}
        animate={variants.fadeUp.animate}
        transition={springs.smooth}
      >
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50">
            <UserPlus className="h-6 w-6 text-indigo-600" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">Create Your Team</h2>
          <p className="mt-1 text-sm text-gray-500">
            Start by giving your team a name. You can invite members after.
          </p>
        </div>

        {error ? (
          <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        ) : null}

        <div className="mt-6 flex gap-3">
          <input
            type="text"
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            placeholder="Team name"
            className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCreateTeam();
            }}
          />
          <button
            onClick={handleCreateTeam}
            disabled={isPending || !teamName.trim()}
            className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
          >
            {isPending ? 'Creating...' : 'Create Team'}
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="space-y-6"
      initial={variants.fadeUp.initial}
      animate={variants.fadeUp.animate}
      transition={springs.smooth}
    >
      {/* Team Info */}
      <div className="rounded-xl border border-gray-200 bg-white px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">{team.name}</h2>
            <p className="text-sm text-gray-500">
              {members.length} {members.length === 1 ? 'member' : 'members'}
            </p>
          </div>
        </div>
      </div>

      {/* Error */}
      <AnimatePresence>
        {error ? (
          <motion.div
            className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            {error}
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Invite Form (owners and admins only) */}
      {isOwnerOrAdmin ? (
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="mb-4 text-sm font-medium text-gray-900">Invite Member</h3>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="Email address"
              className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleInvite();
              }}
            />
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as TeamRole)}
              className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              {assignableRoles.map((r) => (
                <option key={r} value={r}>
                  {roleConfig[r].label}
                </option>
              ))}
            </select>
            <button
              onClick={handleInvite}
              disabled={isPending || !inviteEmail.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
            >
              <UserPlus className="h-4 w-4" />
              {isPending ? 'Inviting...' : 'Invite'}
            </button>
          </div>
        </div>
      ) : null}

      {/* Members List */}
      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 px-6 py-4">
          <h3 className="text-sm font-medium text-gray-900">Team Members</h3>
        </div>

        {members.length === 0 ? (
          <div className="px-6 py-8 text-center text-sm text-gray-500">
            No team members yet. Invite someone to get started.
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            <AnimatePresence initial={false}>
              {members.map((member) => {
                const displayName = member.userName ?? member.userEmail ?? member.invitedEmail ?? 'Unknown';
                const displayEmail = member.userEmail ?? member.invitedEmail ?? '';
                const initial = displayName[0]?.toUpperCase() ?? '?';
                const isPendingInvite = !member.acceptedAt;

                return (
                  <motion.li
                    key={member.id}
                    className="flex items-center justify-between px-6 py-4"
                    layout
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 8 }}
                    transition={springs.snappy}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-medium text-indigo-600">
                        {initial}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-medium text-gray-900">
                            {displayName}
                          </p>
                          {isPendingInvite ? (
                            <span className="shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-600">
                              Pending
                            </span>
                          ) : null}
                        </div>
                        <p className="truncate text-xs text-gray-500">{displayEmail}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {/* Role badge or selector */}
                      {isOwner && member.role !== 'owner' ? (
                        <select
                          value={member.role}
                          onChange={(e) => handleRoleChange(member.id, e.target.value as TeamRole)}
                          disabled={isPending}
                          className="rounded-lg border border-gray-200 px-2 py-1 text-xs text-gray-700 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        >
                          {assignableRoles.map((r) => (
                            <option key={r} value={r}>
                              {roleConfig[r].label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <RoleBadge role={member.role} />
                      )}

                      {/* Remove button */}
                      {isOwnerOrAdmin && member.role !== 'owner' ? (
                        <button
                          onClick={() => handleRemove(member.id)}
                          disabled={isPending}
                          className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
                          aria-label={`Remove ${displayName}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      ) : null}
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </motion.div>
  );
}
