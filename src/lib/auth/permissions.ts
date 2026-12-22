import type { PostStatus, UserRole } from '@/types/database';

const ROLE_WEIGHT: Record<UserRole, number> = {
  author: 1,
  editor: 2,
  admin: 3,
  super_admin: 4,
};

export function hasMinimumRole(userRole: UserRole | null | undefined, required: UserRole): boolean {
  if (!userRole) return false;
  return ROLE_WEIGHT[userRole] >= ROLE_WEIGHT[required];
}

export function canAccessAdmin(role: UserRole | null | undefined): boolean {
  return hasMinimumRole(role, 'author');
}

export function canPublishPost(role: UserRole | null | undefined): boolean {
  return hasMinimumRole(role, 'editor');
}

export function canManagePostStatus(role: UserRole | null | undefined, targetStatus: PostStatus): boolean {
  if (!role) return false;
  if (targetStatus === 'draft') return hasMinimumRole(role, 'author');
  return hasMinimumRole(role, 'editor');
}

export function canEditPost(
  role: UserRole | null | undefined,
  userId: string,
  postCreatedBy: string | null,
  currentStatus: PostStatus
): boolean {
  if (!role) return false;
  if (hasMinimumRole(role, 'editor')) return true;
  // Authors can only edit their own drafts
  return role === 'author' && postCreatedBy === userId && currentStatus === 'draft';
}

export function canDeletePost(role: UserRole | null | undefined): boolean {
  return hasMinimumRole(role, 'editor');
}

export function canManageCategories(role: UserRole | null | undefined): boolean {
  return hasMinimumRole(role, 'editor');
}

export function canManageAuthors(role: UserRole | null | undefined): boolean {
  return hasMinimumRole(role, 'editor');
}

export function canManageVideos(role: UserRole | null | undefined): boolean {
  return hasMinimumRole(role, 'editor');
}

export function canUploadMedia(role: UserRole | null | undefined): boolean {
  return hasMinimumRole(role, 'author');
}

export function canDeleteMedia(
  role: UserRole | null | undefined,
  userId: string,
  uploadedBy: string | null
): boolean {
  if (!role) return false;
  if (hasMinimumRole(role, 'admin')) return true;
  return uploadedBy === userId;
}

export function canManageSettings(role: UserRole | null | undefined): boolean {
  return hasMinimumRole(role, 'admin');
}

export function canManageMenus(role: UserRole | null | undefined): boolean {
  return hasMinimumRole(role, 'admin');
}

export function canManageAds(role: UserRole | null | undefined): boolean {
  return hasMinimumRole(role, 'admin');
}

export function canManagePages(role: UserRole | null | undefined): boolean {
  return hasMinimumRole(role, 'admin');
}

export function canManageNewsletter(role: UserRole | null | undefined): boolean {
  return hasMinimumRole(role, 'admin');
}

export function canManageUsers(role: UserRole | null | undefined): boolean {
  return hasMinimumRole(role, 'admin');
}

export function canAssignRole(actorRole: UserRole | null | undefined, targetRole: UserRole): boolean {
  if (!actorRole) return false;
  if (actorRole === 'super_admin') return true;
  if (actorRole === 'admin') {
    return targetRole !== 'super_admin';
  }
  return false;
}

/**
 * Resolves the effective published_at and scheduled_at timestamps while strictly
 * preserving independent publication dates (never overwriting created_at).
 */
export function resolvePublicationTimestamps(input: {
  status: PostStatus;
  published_at?: string | null;
  scheduled_at?: string | null;
  existing_published_at?: string | null;
  now?: Date;
}): { published_at: string | null; scheduled_at: string | null; error?: string } {
  const nowIso = (input.now ?? new Date()).toISOString();

  if (input.status === 'scheduled') {
    if (!input.scheduled_at) {
      return {
        published_at: input.published_at ?? input.existing_published_at ?? null,
        scheduled_at: null,
        error: 'Scheduled posts require a scheduled publication date and time.',
      };
    }
    const schedDate = new Date(input.scheduled_at);
    if (Number.isNaN(schedDate.getTime())) {
      return {
        published_at: null,
        scheduled_at: null,
        error: 'Invalid scheduled publication date.',
      };
    }
    return {
      // Allow an editor to pre-set an independent displayed publication date if desired
      published_at: input.published_at ? new Date(input.published_at).toISOString() : schedDate.toISOString(),
      scheduled_at: schedDate.toISOString(),
    };
  }

  if (input.status === 'published') {
    const pubDate = input.published_at
      ? new Date(input.published_at)
      : input.existing_published_at
      ? new Date(input.existing_published_at)
      : new Date(nowIso);

    if (Number.isNaN(pubDate.getTime())) {
      return {
        published_at: null,
        scheduled_at: null,
        error: 'Invalid publication date.',
      };
    }

    return {
      published_at: pubDate.toISOString(),
      scheduled_at: null,
    };
  }

  // draft or archived: preserve any explicitly set published_at without forcing now
  return {
    published_at: input.published_at
      ? new Date(input.published_at).toISOString()
      : input.existing_published_at ?? null,
    scheduled_at: input.scheduled_at ? new Date(input.scheduled_at).toISOString() : null,
  };
}
