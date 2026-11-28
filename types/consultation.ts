import { CueConfiguration } from './cue';

export type ContactMethod = 'phone' | 'whatsapp' | 'email' | 'video';
export type PreferredTime = 'morning' | 'afternoon' | 'evening' | 'anytime';
export type ConsultationStatus = 'pending' | 'contacted' | 'completed' | 'cancelled';

export interface ConsultationRecord {
  id: string;
  consultationNumber: string;
  fullName: string;
  email: string;
  phone: string;
  preferredMethod: ContactMethod;
  preferredTime: PreferredTime;
  topics: string[];
  notes?: string;
  cue: CueConfiguration;
  estimatedPrice: number;
  status: ConsultationStatus;
  adminNotes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateConsultationPayload {
  fullName: string;
  email: string;
  phone: string;
  preferredMethod: ContactMethod;
  preferredTime: PreferredTime;
  topics?: string[];
  notes?: string;
  cue: CueConfiguration;
  estimatedPrice: number;
}
