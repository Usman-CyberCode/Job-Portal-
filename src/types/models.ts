export type UserRole = 'candidate' | 'employer' | 'admin';

export type JobType = 'Full-time' | 'Part-time' | 'Remote' | 'Contract' | 'Internship';

export type ExperienceLevel = 'Entry' | 'Mid-Level' | 'Senior' | 'Lead';

export type ApplicationStatus = 'Pending' | 'Reviewed' | 'Shortlisted' | 'Rejected';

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

export interface Company {
  id: string;
  name: string;
  industry: string;
  location: string;
  size: string;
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
  companyLogo: string;
  location: string;
  type: JobType;
  category: string;
  experience: ExperienceLevel;
  salary: string;
  postedDate: string;
  featured: boolean;
  description: string;
  responsibilities: string[];
  requirements: string[];
  employerId?: string;
  status: 'Active' | 'Closed';
}

export interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  coverLetter: string;
  appliedDate: string;
  status: ApplicationStatus;
}

export interface JobFilterState {
  keyword: string;
  location: string;
  category: string;
  type: string;
  experience: string;
}
