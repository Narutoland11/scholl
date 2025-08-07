export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'monitor' | 'student' | 'professor' | 'user';
  photoURL?: string;
  department?: string;
  studentId?: string;
  phone?: string;
  createdAt: Date;
  lastLogin?: Date;
  isActive: boolean;
}

export interface Schedule {
  id: string;
  monitorId: string;
  monitorName: string;
  date: Date;
  startTime: string;
  endTime: string;
  shift: 'morning' | 'afternoon' | 'evening';
  status: 'scheduled' | 'completed' | 'cancelled';
  specialty?: string;
  notes?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Reservation {
  id: string;
  userId: string;
  userName: string;
  computerNumber?: number;
  date: Date;
  startTime: string;
  endTime: string;
  purpose: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  createdAt: Date;
}

export interface Computer {
  id: string;
  number: number;
  status: 'available' | 'occupied' | 'maintenance' | 'reserved';
  specifications: {
    cpu: string;
    ram: string;
    os: string;
    software: string[];
  };
  lastMaintenance?: Date;
  currentUserId?: string;
}

export interface Issue {
  id: string;
  reportedBy: string;
  reporterName: string;
  computerNumber?: number;
  title: string;
  description: string;
  type: 'hardware' | 'software' | 'network' | 'other';
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  assignedTo?: string;
  adminResponse?: string;
  resolution?: string;
  createdAt: Date;
  updatedAt?: Date;
  resolvedAt?: Date;
  photos?: string[];
}

export interface LabStats {
  totalComputers: number;
  availableComputers: number;
  occupiedComputers: number;
  maintenanceComputers: number;
  currentUsers: number;
  todayReservations: number;
  activeIssues: number;
}
