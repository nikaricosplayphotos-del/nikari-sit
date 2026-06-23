import type { ResolvedUserAvatar } from "@/lib/users/avatarPhoto";

export type CollaboratorUnifiedUserIdentity = {
  displayName: string;
  memberSince: string;
  avatar: ResolvedUserAvatar;
  isOwnProfile: boolean;
  canEditAvatar: boolean;
  onEditAvatar?: () => void;
  currentEmail?: string | null;
  roleBadge?: string | null;
};
