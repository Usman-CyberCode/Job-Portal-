export type UserRole = 'candidate' | 'employer' | 'admin';

export type JobType = 'Full-time' | 'Part-time' | 'Remote' | 'Contract' | 'Internship';

export type WorkMode = 'Remote' | 'Hybrid' | 'Onsite';

export type ExperienceLevel = 'Entry' | 'Mid-Level' | 'Senior' | 'Lead';

export type ApplicationStatus =
  | 'Applied'
  | 'Pending'
  | 'Under Review'
  | 'Reviewed'
  | 'Shortlisted'
  | 'Interview Scheduled'
  | 'Rejected'
  | 'Hired';

export type ApprovalStatus = 'Approved' | 'Pending' | 'Rejected';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  companyName?: string;
  title?: string;
  createdAt: string;
  status: 'Active' | 'Suspended';
}

export interface CandidateProfile {
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  location: string;
  education: string;
  skills: string[];
  experience: string;
  summary: string;
  updatedAt: string;
}

export interface EmployerProfile {
  userId: string;
  companyId: string;
  companyName: string;
  contactEmail: string;
  contactPhone: string;
  updatedAt: string;
}

export interface Company {
  id: string;
  name: string;
  industry: string;
  location: string;
  website?: string;
  size: string;
  foundedYear?: string;
  contactEmail?: string;
  logoUrl?: string;
  employerId?: string;
  openPositions: number;
  logoInitials: string;
  description: string;
  verified: boolean;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  jobCount: number;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  companyId?: string;
  companyLogo: string;
  location: string;
  type: JobType;
  workMode?: WorkMode;
  category: string;
  experience: ExperienceLevel;
  salary: string;
  salaryMin?: number;
  salaryMax?: number;
  postedDate: string;
  createdAt?: string;
  expiryDate?: string;
  featured: boolean;
  description: string;
  responsibilities: string[];
  requirements: string[];
  employerId?: string;
  status: 'Active' | 'Closed';
  approvalStatus?: ApprovalStatus;
}

export interface ApplicationStatusEvent {
  status: ApplicationStatus;
  date: string;
  note?: string;
}

export interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  resumeId?: string;
  coverLetter: string;
  appliedDate: string;
  status: ApplicationStatus;
  statusHistory?: ApplicationStatusEvent[];
}

export interface Resume {
  id: string;
  candidateId: string;
  fullName: string;
  email: string;
  phone: string;
  location: string;
  summary: string;
  education: string;
  experience: string;
  skills: string[];
  updatedAt: string;
}

export interface Interview {
  id: string;
  applicationId: string;
  jobId: string;
  jobTitle: string;
  company: string;
  candidateId: string;
  candidateName: string;
  employerId: string;
  date: string;
  time: string;
  duration?: string;
  type: 'Online' | 'In-person' | 'Video' | 'Phone' | 'Onsite';
  locationOrLink: string;
  instructions?: string;
  responseStatus?: 'Pending' | 'Accepted' | 'Declined';
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface SavedJob {
  id: string;
  userId: string;
  jobId: string;
  savedAt: string;
}

export interface JobReport {
  id: string;
  jobId: string;
  jobTitle: string;
  reporterId: string;
  reason: string;
  details: string;
  status: 'Pending' | 'Open' | 'Under Review' | 'Resolved' | 'Dismissed';
  adminNotes?: string;
  createdAt: string;
}

export interface CompanyVerification {
  id: string;
  companyId: string;
  companyName: string;
  employerId: string;
  registrationNumber: string;
  status: 'Pending' | 'Approved' | 'Verified' | 'Rejected';
  rejectionReason?: string;
  history?: Array<{ status: string; date: string; note?: string }>;
  submittedAt: string;
}

export interface JobView {
  id: string;
  userId: string;
  jobId: string;
  viewedAt: string;
}

export interface JobFilterState {
  keyword: string;
  location: string;
  category: string;
  type: string;
  workMode?: string;
  experience: string;
}
