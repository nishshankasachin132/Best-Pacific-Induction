
export enum UserRole {
  ADMIN = 'ADMIN',
  EMPLOYEE = 'EMPLOYEE'
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  type: 'pdf' | 'image';
}

export interface InductionModule {
  id: string;
  title: string;
  description: string;
  content: string;
  category: 'History' | 'Safety' | 'HR' | 'Operations' | 'Culture';
  estimatedTime: string;
  imageUrl?: string;
  attachments?: Attachment[];
}

export interface User {
  id: string;
  username: string; // Email address
  fullName: string;
  role: UserRole;
  department: string;
  password: string;
  completedModuleIds: string[];
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}
