'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createUntypedClient } from '@/lib/supabase/db';
import { createTeamSchema, inviteMemberSchema } from '@/schemas/team.schema';
import type { Team, TeamMember, TeamRole } from '@/types/team';

interface ActionResult<T = undefined> {
  success: boolean;
  data?: T;
  error?: string;
}

interface TeamWithMembers {
  team: Team;
  members: TeamMember[];
}

function mapTeam(row: Record<string, unknown>): Team {
  return {
    id: row.id as string,
    name: row.name as string,
    ownerId: row.owner_id as string,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

function mapMember(row: Record<string, unknown>): TeamMember {
  const user = row.users as Record<string, unknown> | null;
  return {
    id: row.id as string,
    teamId: row.team_id as string,
    userId: row.user_id as string | null,
    role: row.role as TeamRole,
    invitedEmail: row.invited_email as string | null,
    invitedAt: row.invited_at as string,
    acceptedAt: row.accepted_at as string | null,
    userEmail: user?.email as string | undefined,
    userName: user?.full_name as string | undefined,
  };
}

export async function createTeam(name: string): Promise<ActionResult<Team>> {
  const supabase = await createClient();
  const db = await createUntypedClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  const parsed = createTeamSchema.safeParse({ name });
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return { success: false, error: firstIssue?.message ?? 'Validation failed' };
  }

  // Verify Business plan
  const { data: userData } = await db
    .from('users')
    .select('plan')
    .eq('id', user.id)
    .single();

  const userRecord = userData as Record<string, unknown> | null;
  if (userRecord?.plan !== 'business') {
    return { success: false, error: 'Team collaboration requires a Business plan' };
  }

  // Check if user already has a team
  const { data: existingTeam } = await db
    .from('teams')
    .select('id')
    .eq('owner_id', user.id)
    .maybeSingle();

  if (existingTeam) {
    return { success: false, error: 'You already have a team' };
  }

  // Create team
  const { data: team, error: teamError } = await db
    .from('teams')
    .insert({
      name: parsed.data.name,
      owner_id: user.id,
    })
    .select()
    .single();

  if (teamError || !team) {
    return { success: false, error: teamError?.message ?? 'Failed to create team' };
  }

  const teamRecord = team as Record<string, unknown>;

  // Add owner as team member
  const { error: memberError } = await db
    .from('team_members')
    .insert({
      team_id: teamRecord.id,
      user_id: user.id,
      role: 'owner',
      accepted_at: new Date().toISOString(),
    });

  if (memberError) {
    // Rollback team creation
    await db.from('teams').delete().eq('id', teamRecord.id);
    return { success: false, error: memberError.message };
  }

  revalidatePath('/settings/team');

  return { success: true, data: mapTeam(teamRecord) };
}

export async function getTeam(): Promise<ActionResult<TeamWithMembers>> {
  const supabase = await createClient();
  const db = await createUntypedClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  // Find team where user is a member
  const { data: membership } = await db
    .from('team_members')
    .select('team_id')
    .eq('user_id', user.id)
    .maybeSingle();

  if (!membership) {
    return { success: false, error: 'No team found' };
  }

  const membershipRecord = membership as Record<string, unknown>;
  const teamId = membershipRecord.team_id as string;

  const { data: team, error: teamError } = await db
    .from('teams')
    .select('*')
    .eq('id', teamId)
    .single();

  if (teamError || !team) {
    return { success: false, error: 'Team not found' };
  }

  const { data: members, error: membersError } = await db
    .from('team_members')
    .select('*, users(email, full_name)')
    .eq('team_id', teamId)
    .order('invited_at', { ascending: true });

  if (membersError) {
    return { success: false, error: membersError.message };
  }

  const membersList = (members as Array<Record<string, unknown>> | null) ?? [];

  return {
    success: true,
    data: {
      team: mapTeam(team as Record<string, unknown>),
      members: membersList.map(mapMember),
    },
  };
}

export async function inviteMember(
  email: string,
  role: TeamRole
): Promise<ActionResult<TeamMember>> {
  const supabase = await createClient();
  const db = await createUntypedClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  const parsed = inviteMemberSchema.safeParse({ email, role });
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return { success: false, error: firstIssue?.message ?? 'Validation failed' };
  }

  // Find user's team and verify owner/admin role
  const { data: membership } = await db
    .from('team_members')
    .select('team_id, role')
    .eq('user_id', user.id)
    .maybeSingle();

  const memberRecord = membership as Record<string, unknown> | null;
  if (!memberRecord) {
    return { success: false, error: 'No team found' };
  }

  if (memberRecord.role !== 'owner' && memberRecord.role !== 'admin') {
    return { success: false, error: 'Only owners and admins can invite members' };
  }

  const teamId = memberRecord.team_id as string;

  // Check if email already invited
  const { data: existing } = await db
    .from('team_members')
    .select('id')
    .eq('team_id', teamId)
    .eq('invited_email', parsed.data.email)
    .maybeSingle();

  if (existing) {
    return { success: false, error: 'This email has already been invited' };
  }

  // Check if user with this email is already a member
  const { data: existingUser } = await db
    .from('users')
    .select('id')
    .eq('email', parsed.data.email)
    .maybeSingle();

  if (existingUser) {
    const existingUserRecord = existingUser as Record<string, unknown>;
    const { data: existingMember } = await db
      .from('team_members')
      .select('id')
      .eq('team_id', teamId)
      .eq('user_id', existingUserRecord.id)
      .maybeSingle();

    if (existingMember) {
      return { success: false, error: 'This user is already a team member' };
    }
  }

  const { data: member, error } = await db
    .from('team_members')
    .insert({
      team_id: teamId,
      user_id: existingUser ? (existingUser as Record<string, unknown>).id : null,
      role: parsed.data.role,
      invited_email: parsed.data.email,
      accepted_at: existingUser ? new Date().toISOString() : null,
    })
    .select('*, users(email, full_name)')
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath('/settings/team');

  return { success: true, data: mapMember(member as Record<string, unknown>) };
}

export async function removeMember(memberId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const db = await createUntypedClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  // Get the member to remove
  const { data: targetMember } = await db
    .from('team_members')
    .select('team_id, role')
    .eq('id', memberId)
    .single();

  const targetRecord = targetMember as Record<string, unknown> | null;
  if (!targetRecord) {
    return { success: false, error: 'Member not found' };
  }

  if (targetRecord.role === 'owner') {
    return { success: false, error: 'Cannot remove the team owner' };
  }

  // Verify current user is owner or admin of same team
  const { data: currentMember } = await db
    .from('team_members')
    .select('role')
    .eq('team_id', targetRecord.team_id)
    .eq('user_id', user.id)
    .single();

  const currentRecord = currentMember as Record<string, unknown> | null;
  if (!currentRecord || (currentRecord.role !== 'owner' && currentRecord.role !== 'admin')) {
    return { success: false, error: 'Only owners and admins can remove members' };
  }

  const { error } = await db
    .from('team_members')
    .delete()
    .eq('id', memberId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath('/settings/team');

  return { success: true };
}

export async function updateMemberRole(
  memberId: string,
  role: TeamRole
): Promise<ActionResult> {
  const supabase = await createClient();
  const db = await createUntypedClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  if (role === 'owner') {
    return { success: false, error: 'Cannot assign owner role' };
  }

  // Get the member to update
  const { data: targetMember } = await db
    .from('team_members')
    .select('team_id, role')
    .eq('id', memberId)
    .single();

  const targetRecord = targetMember as Record<string, unknown> | null;
  if (!targetRecord) {
    return { success: false, error: 'Member not found' };
  }

  if (targetRecord.role === 'owner') {
    return { success: false, error: 'Cannot change the owner role' };
  }

  // Verify current user is owner of same team
  const { data: currentMember } = await db
    .from('team_members')
    .select('role')
    .eq('team_id', targetRecord.team_id)
    .eq('user_id', user.id)
    .single();

  const currentRecord = currentMember as Record<string, unknown> | null;
  if (!currentRecord || currentRecord.role !== 'owner') {
    return { success: false, error: 'Only the team owner can change roles' };
  }

  const { error } = await db
    .from('team_members')
    .update({ role })
    .eq('id', memberId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath('/settings/team');

  return { success: true };
}
