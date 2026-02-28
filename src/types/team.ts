export type TeamRole = 'owner' | 'admin' | 'editor' | 'viewer';

export interface Team {
  id: string;
  name: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface TeamMember {
  id: string;
  teamId: string;
  userId: string | null;
  role: TeamRole;
  invitedEmail: string | null;
  invitedAt: string;
  acceptedAt: string | null;
  userEmail?: string;
  userName?: string;
}
