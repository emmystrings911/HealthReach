export interface Consultation {
  id?: string;
  full_name: string;
  phone: string;
  age?: number;
  symptoms: string;
  urgency?: string;
  preferred_time?: string;
  status?: string;
}