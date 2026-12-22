import { describe, expect, it } from 'vitest';
import {
  canAssignRole,
  canDeletePost,
  canEditPost,
  canManagePostStatus,
  canManageSettings,
  canPublishPost,
  resolvePublicationTimestamps,
} from '@/lib/auth/permissions';

describe('Role-Based Access Control (RBAC)', () => {
  it('prevents authors from publishing or deleting posts', () => {
    expect(canPublishPost('author')).toBe(false);
    expect(canManagePostStatus('author', 'draft')).toBe(true);
    expect(canManagePostStatus('author', 'published')).toBe(false);
    expect(canManagePostStatus('author', 'scheduled')).toBe(false);
    expect(canDeletePost('author')).toBe(false);
  });

  it('allows authors to edit only their own drafts', () => {
    expect(canEditPost('author', 'u1', 'u1', 'draft')).toBe(true);
    expect(canEditPost('author', 'u1', 'u1', 'published')).toBe(false);
    expect(canEditPost('author', 'u1', 'u2', 'draft')).toBe(false);
    expect(canEditPost('editor', 'u1', 'u2', 'published')).toBe(true);
  });

  it('restricts settings and super_admin role assignment properly', () => {
    expect(canManageSettings('editor')).toBe(false);
    expect(canManageSettings('admin')).toBe(true);
    expect(canAssignRole('admin', 'editor')).toBe(true);
    expect(canAssignRole('admin', 'super_admin')).toBe(false);
    expect(canAssignRole('super_admin', 'super_admin')).toBe(true);
  });
});

describe('Independent Publication Date & Scheduling Logic', () => {
  it('preserves a backdated publication date (e.g., Dec 18 on an article created Dec 21)', () => {
    const res = resolvePublicationTimestamps({
      status: 'published',
      published_at: '2026-12-18T06:00:00.000Z',
      now: new Date('2026-12-21T16:00:00.000Z'),
    });
    expect(res.error).toBeUndefined();
    expect(res.published_at).toBe('2026-12-18T06:00:00.000Z');
    expect(res.scheduled_at).toBeNull();
  });

  it('requires scheduled_at for scheduled articles', () => {
    const invalid = resolvePublicationTimestamps({
      status: 'scheduled',
      scheduled_at: null,
    });
    expect(invalid.error).toBeDefined();

    const valid = resolvePublicationTimestamps({
      status: 'scheduled',
      scheduled_at: '2026-12-25T09:00:00.000Z',
    });
    expect(valid.error).toBeUndefined();
    expect(valid.scheduled_at).toBe('2026-12-25T09:00:00.000Z');
  });
});
