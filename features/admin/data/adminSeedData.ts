import {
  AdminUserRecord,
  PostModerationItem,
  BookModerationItem,
  AuditLogEntry,
} from '../types';

export const INITIAL_USERS: AdminUserRecord[] = [
  { id: '1', name: 'Aarav Mishra', erp: 'NIU-24-14789', branch: 'CSE', year: '3rd', role: 'Student', status: 'Active' },
  { id: '2', name: 'Priya Sharma', erp: 'NIU-24-14803', branch: 'CSE (AI/ML)', year: '3rd', role: 'Organizer', status: 'Active' },
  { id: '3', name: 'Rohan Verma', erp: 'NIU-25-15021', branch: 'IT', year: '2nd', role: 'Student', status: 'Active' },
  { id: '4', name: 'Sneha Patil', erp: 'NIU-24-14876', branch: 'CSE (AI/ML)', year: '3rd', role: 'Student', status: 'Suspended' },
  { id: '5', name: 'Karan Singh', erp: 'NIU-25-15043', branch: 'ECE', year: '3rd', role: 'Student', status: 'Active' },
  { id: '6', name: 'Uttamraj Singh', erp: 'NIU-24-14701', branch: 'CSE (AI/ML)', year: '3rd', role: 'Admin', status: 'Active' },
];

export const INITIAL_POST_MODERATION: PostModerationItem[] = [
  {
    id: 'pm-1',
    author: 'Ankit Das',
    time: '2h ago',
    title: 'Looking for a partner for Smart India Hackathon 🚀',
    body: 'Need teammates from CSE/IT, DM if interested!',
    state: 'pending',
  },
  {
    id: 'pm-2',
    author: 'Neha Gupta',
    time: '4h ago',
    title: 'Selling: DBMS (Korth) – Like New',
    body: 'Price: ₹350 | DM for details.',
    state: 'pending',
  },
  {
    id: 'pm-3',
    author: 'Rishi Tomar',
    time: '6h ago',
    title: 'Event: Workshop on GenAI (Unofficial)',
    body: 'Join this external workshop on Sunday...',
    state: 'pending',
  },
];

export const INITIAL_BOOK_MODERATION: BookModerationItem[] = [
  {
    id: 'bm-1',
    title: 'DBMS (Korth) – 7th Ed.',
    seller: 'by Rohan Verma • ₹250',
    state: 'pending',
  },
  {
    id: 'bm-2',
    title: 'ML by Andrew Ng',
    seller: 'by Sneha Patil • ₹450',
    state: 'pending',
  },
  {
    id: 'bm-3',
    title: 'Operating System Concepts (10th Ed)',
    seller: 'by Aarav Mishra • ₹320',
    state: 'pending',
  },
];

export const INITIAL_AUDIT_LOG: AuditLogEntry[] = [
  {
    id: 'log-1',
    action: 'Approved Student Verification',
    target: 'Aarav Mishra (NIU-24-14789)',
    time: '12m ago',
  },
  {
    id: 'log-2',
    action: 'Published Campus Announcement',
    target: 'Winter Break Academic Calendar',
    time: '1h ago',
  },
];
