export type UserRole = 'admin' | 'employee' | 'client';

export type ProjectStatus = 'planning' | 'in_progress' | 'review' | 'completed' | 'on_hold';

export type ServiceRequestStatus = 'pending' | 'approved' | 'rejected';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  avatar_url?: string;
  phone?: string;
  bio?: string;
  company_id?: string;
  created_at: string;
  updated_at: string;
}

export interface ClientCompany {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  website?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: string;
  name: string;
  description?: string;
  price?: number;
  duration_days?: number;
  created_by?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ServiceRequest {
  id: string;
  client_id: string;
  service_id: string;
  status: ServiceRequestStatus;
  message?: string;
  admin_note?: string;
  reviewed_by?: string;
  reviewed_at?: string;
  created_at: string;
  updated_at: string;
  // Joined
  client?: Profile;
  service?: Service;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  client_id: string;
  company_id?: string;
  service_id?: string;
  service_request_id?: string;
  status: ProjectStatus;
  start_date?: string;
  end_date?: string;
  budget?: number;
  created_by?: string;
  created_at: string;
  updated_at: string;
  // Joined
  client?: Profile;
  company?: ClientCompany;
  service?: Service;
  assignments?: ProjectAssignment[];
}

export interface ProjectAssignment {
  id: string;
  project_id: string;
  employee_id: string;
  assigned_by?: string;
  assigned_at: string;
  // Joined
  employee?: Profile;
  project?: Project;
}

export interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
  // Joined
  sender?: Profile;
  receiver?: Profile;
}

export interface DashboardStats {
  totalProjects: number;
  activeProjects: number;
  totalEmployees: number;
  totalClients: number;
  pendingRequests: number;
  completedProjects: number;
}
