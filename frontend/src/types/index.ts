export type IssueStatus = 'OPEN' | 'UNDER_REVIEW' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED' | 'REJECTED' | 'DUPLICATE'
export type IssueSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
export type IssueCategory = 'ROADS' | 'WATER' | 'ELECTRICITY' | 'WASTE' | 'PARKS' | 'SAFETY' | 'DRAINAGE' | 'BUILDINGS' | 'TRANSPORT' | 'ENVIRONMENT' | 'OTHER'
export type UserRole = 'CITIZEN' | 'OFFICER' | 'ADMIN'

export interface User {
  id: string
  name: string
  email: string
  phone?: string
  role: UserRole
  avatar?: string
  civicScore: number
  emailVerified: boolean
  createdAt: string
  department?: Department
  _count?: { reportedIssues: number; comments: number }
}

export interface Department {
  id: string
  name: string
  description?: string
  jurisdiction?: string
  slaHours: number
  _count?: { issues: number; officers: number }
}

export interface IssueMedia {
  id: string
  url: string
  key: string
  type: 'IMAGE' | 'VIDEO' | 'DOCUMENT'
  mimeType?: string
}

export interface TimelineEntry {
  id: string
  status: IssueStatus
  note?: string
  timestamp: string
  isPublic: boolean
  officer?: Pick<User, 'id' | 'name' | 'avatar'>
}

export interface Comment {
  id: string
  text: string
  mediaUrl?: string
  isOfficer: boolean
  createdAt: string
  user: Pick<User, 'id' | 'name' | 'avatar' | 'role'>
}

export interface Vote {
  userId: string
  type: 'UPVOTE' | 'CONFIRM' | 'DUPLICATE'
}

export interface Issue {
  id: string
  title: string
  description: string
  category: IssueCategory
  subcategory?: string
  severity: IssueSeverity
  status: IssueStatus
  latitude?: number
  longitude?: number
  address?: string
  city?: string
  priorityScore: number
  aiCategory?: string
  aiConfidence?: number
  isDuplicate: boolean
  resolvedAt?: string
  resolutionNote?: string
  viewCount: number
  createdAt: string
  updatedAt: string
  createdBy: Pick<User, 'id' | 'name' | 'avatar'>
  assignedTo?: Pick<User, 'id' | 'name' | 'avatar'>
  department?: Department
  media: IssueMedia[]
  timeline: TimelineEntry[]
  comments: Comment[]
  votes: Vote[]
  _count?: { votes: number; comments: number }
}

export interface Notification {
  id: string
  type: 'STATUS_UPDATE' | 'COMMENT' | 'ASSIGNMENT' | 'RESOLUTION' | 'SYSTEM' | 'VOTE'
  title: string
  text: string
  link?: string
  read: boolean
  createdAt: string
}

export interface Pagination {
  page: number
  limit: number
  total: number
  pages: number
}

export interface IssueListResponse {
  issues: Issue[]
  pagination: Pagination
}

// Category metadata for UI
export const CATEGORIES: Record<IssueCategory, { label: string; icon: string; color: string }> = {
  ROADS: { label: 'Roads', icon: '🛣️', color: '#f97316' },
  WATER: { label: 'Water', icon: '💧', color: '#3b82f6' },
  ELECTRICITY: { label: 'Electricity', icon: '⚡', color: '#f59e0b' },
  WASTE: { label: 'Waste', icon: '🗑️', color: '#10b981' },
  PARKS: { label: 'Parks', icon: '🌳', color: '#22c55e' },
  SAFETY: { label: 'Safety', icon: '🛡️', color: '#ef4444' },
  DRAINAGE: { label: 'Drainage', icon: '🌊', color: '#06b6d4' },
  BUILDINGS: { label: 'Buildings', icon: '🏢', color: '#8b5cf6' },
  TRANSPORT: { label: 'Transport', icon: '🚌', color: '#ec4899' },
  ENVIRONMENT: { label: 'Environment', icon: '🌿', color: '#84cc16' },
  OTHER: { label: 'Other', icon: '📋', color: '#6b7280' },
}

export const STATUS_CONFIG: Record<IssueStatus, { label: string; color: string; bg: string }> = {
  OPEN: { label: 'Open', color: '#1d4ed8', bg: '#dbeafe' },
  UNDER_REVIEW: { label: 'Under Review', color: '#92400e', bg: '#fef3c7' },
  IN_PROGRESS: { label: 'In Progress', color: '#5b21b6', bg: '#ede9fe' },
  RESOLVED: { label: 'Resolved', color: '#065f46', bg: '#d1fae5' },
  CLOSED: { label: 'Closed', color: '#374151', bg: '#f3f4f6' },
  REJECTED: { label: 'Rejected', color: '#991b1b', bg: '#fee2e2' },
  DUPLICATE: { label: 'Duplicate', color: '#374151', bg: '#f3f4f6' },
}

export const SEVERITY_CONFIG: Record<IssueSeverity, { label: string; color: string; bg: string }> = {
  LOW: { label: 'Low', color: '#065f46', bg: '#d1fae5' },
  MEDIUM: { label: 'Medium', color: '#92400e', bg: '#fef3c7' },
  HIGH: { label: 'High', color: '#9a3412', bg: '#ffedd5' },
  CRITICAL: { label: 'Critical', color: '#991b1b', bg: '#fee2e2' },
}
