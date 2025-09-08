// User types
export interface User {
  id: string;
  email: string;
  username: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserSession {
  user: User;
  token: string;
}

// Poll types
export interface Poll {
  id: string;
  title: string;
  description?: string;
  creatorId: string;
  creator: User;
  options: PollOption[];
  isPublic: boolean;
  allowMultipleVotes: boolean;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  totalVotes: number;
  status: PollStatus;
}

export interface PollOption {
  id: string;
  pollId: string;
  text: string;
  order: number;
  votes: Vote[];
  voteCount: number;
}

export interface Vote {
  id: string;
  pollId: string;
  optionId: string;
  userId: string;
  user?: User;
  createdAt: Date;
}

// Enums
export enum PollStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  CLOSED = 'closed',
  EXPIRED = 'expired'
}

// Form types
export interface CreatePollData {
  title: string;
  description?: string;
  options: string[];
  isPublic: boolean;
  allowMultipleVotes: boolean;
  expiresAt?: Date;
}

export interface UpdatePollData {
  title?: string;
  description?: string;
  isPublic?: boolean;
  expiresAt?: Date;
  status?: PollStatus;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  username: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export interface ForgotPasswordData {
  email: string;
}

export interface ResetPasswordData {
  token: string;
  password: string;
  confirmPassword: string;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Dashboard types
export interface DashboardStats {
  totalPolls: number;
  activePolls: number;
  totalVotes: number;
  totalViews: number;
}

export interface PollWithStats extends Poll {
  viewCount: number;
  recentVotes: Vote[];
}

// Filter and sort types
export interface PollFilters {
  status?: PollStatus;
  isPublic?: boolean;
  creatorId?: string;
  search?: string;
}

export interface SortOptions {
  field: 'createdAt' | 'updatedAt' | 'totalVotes' | 'title';
  order: 'asc' | 'desc';
}

export interface PaginationOptions {
  page: number;
  limit: number;
}

// Component prop types
export interface PollCardProps {
  poll: Poll;
  showActions?: boolean;
  onVote?: (optionId: string) => void;
  onDelete?: (pollId: string) => void;
  onEdit?: (pollId: string) => void;
}

export interface VoteResultsProps {
  options: PollOption[];
  totalVotes: number;
  userVotes?: string[];
  showPercentages?: boolean;
}
