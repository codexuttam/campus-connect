export type AdminSection =
  | 'dashboard'
  | 'users'
  | 'verification'
  | 'moderation'
  | 'communities'
  | 'hackathons'
  | 'webinars'
  | 'events'
  | 'books'
  | 'registrations'
  | 'announcements'
  | 'reports'
  | 'roles'
  | 'settings';

export interface AdminUserRecord {
  id: string;
  name: string;
  erp: string;
  branch: string;
  year: string;
  role: string;
  status: string;
}

export interface PostModerationItem {
  id: string;
  author: string;
  time: string;
  title: string;
  body: string;
  state: string;
}

export interface BookModerationItem {
  id: string;
  title: string;
  seller: string;
  state: string;
}

export interface AuditLogEntry {
  id: string;
  action: string;
  target: string;
  time: string;
}
