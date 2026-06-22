/**
 * Types for the Volunteer Matching & Event Coordinator App
 */

export interface Volunteer {
  id: string;
  _id?: string;
  name: string;
  email: string;
  phone: string;
  skills: string[];
  interests: string[];
  availability: string; // e.g., "Weekends", "Evenings", "Weekday mornings", "Flexible"
  biography: string;
  hoursContributed: number;
  status: 'active' | 'inactive';
  joinedDate: string;
}

export interface Event {
  id: string;
  _id?: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  requiredSkills: string[];
  category: string; // e.g., "Environment", "Education", "Healthcare", "Food Bank", "Disaster Relief"
  maxVolunteers: number;
  status: 'upcoming' | 'completed' | 'cancelled';
}

export interface Registration {
  id: string;
  _id?: string;
  volunteerId: string;
  eventId: string;
  status: 'pending' | 'approved' | 'rejected' | 'attended';
  registeredAt: string;
}

export interface MatchResult {
  volunteerId: string;
  eventId: string;
  score: number; // 0-100
  reasons: string[];
}
