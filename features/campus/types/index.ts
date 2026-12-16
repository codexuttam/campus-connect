export type CampusModuleKey =
  | 'hackathons'
  | 'events'
  | 'webinars'
  | 'communities'
  | 'careers'
  | 'resources'
  | 'lost-found'
  | 'college'
  | 'help';

export interface CampusHackathon {
  id: string;
  title: string;
  date: string;
  prize: string;
  venue: string;
  teamSize: string;
  registered: string;
  status: string;
  tracks: string[];
  description: string;
}

export interface TeammateProfile {
  id: string;
  name: string;
  branch: string;
  skills: string[];
  lookingFor: string;
}

export interface CampusWebinar {
  id: string;
  title: string;
  speaker: string;
  role: string;
  date: string;
  registered: string;
  status: string;
  topics: string[];
}

export interface CampusEventSlot {
  time: string;
  topic: string;
}

export interface CampusEvent {
  id: string;
  title: string;
  date: string;
  venue: string;
  registered: string;
  status: string;
  schedule: CampusEventSlot[];
}
