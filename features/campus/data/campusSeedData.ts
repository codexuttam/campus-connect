import {
  CampusHackathon,
  TeammateProfile,
  CampusWebinar,
  CampusEvent,
} from '../types';

export const HACKATHONS: CampusHackathon[] = [
  {
    id: 'hack-1',
    title: "NIU CodeSprint '26",
    date: '5 - 6 Dec 2025 • 24 Hr Hackathon',
    prize: '₹1,50,000 Prize Pool',
    venue: 'NIU Main Auditorium & Innovation Labs',
    teamSize: 'Teams of 2–4',
    registered: '412 / 500',
    status: 'Active',
    tracks: ['Generative AI & Agents', 'Campus FinTech', 'Smart Healthcare', 'Open Innovation'],
    description:
      'Noida International University flagship 24-hour coding marathon organized by NIU Coding Club. Build working prototypes judged by industry engineering leaders.',
  },
  {
    id: 'hack-2',
    title: 'Hackemon 2.0 – Inter-College',
    date: '20 - 21 Jan 2026 • Inter-College Sprint',
    prize: '₹1,00,000 Prize Pool',
    venue: 'School of Engineering & Technology (SET)',
    teamSize: 'Teams of 3–4',
    registered: '189 / 300',
    status: 'Upcoming',
    tracks: ['Web3 & Cybersecurity', 'EdTech', 'Climate & Sustainability'],
    description:
      '36-hour inter-university hackathon bringing together top builders across NCR for hardware and software product sprints.',
  },
  {
    id: 'hack-3',
    title: 'SIH Internal Round 2026',
    date: '15 Dec 2025 • NIU Campus',
    prize: 'National Nomination + ₹50,000 Seed Grant',
    venue: 'Seminar Hall A, Block 3',
    teamSize: 'Teams of 6 (Mandatory 1 Female Member)',
    registered: '76 / 100',
    status: 'Open',
    tracks: ['Ministry Problem Statements', 'Smart Automation', 'MedTech'],
    description:
      'Official Smart India Hackathon internal shortlisting round for Noida International University teams.',
  },
];

export const TEAMMATES_FINDER: TeammateProfile[] = [
  {
    id: 'tm-1',
    name: 'Ankit Das',
    branch: '3rd Year • CSE • NIU-24-14902',
    skills: ['React Native', 'FastAPI', 'Docker'],
    lookingFor: 'Looking for AI/ML & UI/UX partner for Smart India Hackathon',
  },
  {
    id: 'tm-2',
    name: 'Priya Sharma',
    branch: '3rd Year • CSE (AI/ML) • NIU-24-14803',
    skills: ['PyTorch', 'LangChain', 'Python'],
    lookingFor: 'Building an LLM agent for NIU CodeSprint ’26 — need 1 frontend dev',
  },
  {
    id: 'tm-3',
    name: 'Karan Singh',
    branch: '3rd Year • ECE • NIU-25-15043',
    skills: ['IoT', 'Embedded C', 'ESP32'],
    lookingFor: 'Seeking cloud/mobile developer for Smart Healthcare track',
  },
];

export const WEBINARS: CampusWebinar[] = [
  {
    id: 'web-1',
    title: 'AI in Real World: From Transformers to Production Agents',
    speaker: 'Dr. R. Kulkarni',
    role: 'Principal AI Scientist & Visiting Chair',
    date: '8 Dec 2025, 4:00 PM',
    registered: '745 / 1,000',
    status: 'Live Soon',
    topics: ['RAG Architectures', 'Latency Optimization', 'Evaluation Benchmarks'],
  },
  {
    id: 'web-2',
    title: 'Career in Product & AI Engineering',
    speaker: 'Ananya Mehta',
    role: 'Senior Product Manager @ Microsoft',
    date: '14 Dec 2025, 5:00 PM',
    registered: '518 / 800',
    status: 'Scheduled',
    topics: ['Resume Shortlisting', 'AI PM Case Studies', 'Off-Campus Referrals'],
  },
  {
    id: 'web-3',
    title: 'Research with LLMs & Writing Publishable IEEE Papers',
    speaker: 'Prof. S. Verma',
    role: 'Dean of Research, SET • NIU',
    date: '21 Dec 2025, 4:00 PM',
    registered: '430 / 600',
    status: 'Scheduled',
    topics: ['Literature Review', 'Reproducible Experiments', 'IEEE LaTeX Templates'],
  },
];

export const EVENTS_LIST: CampusEvent[] = [
  {
    id: 'ev-1',
    title: 'Tech Talk Series #3: System Design at Scale',
    date: '10 Dec 2025, 2:00 PM',
    venue: 'Seminar Hall, Block B',
    registered: '356 / 400',
    status: 'Open',
    schedule: [
      { time: '02:00 PM', topic: 'Keynote: Distributed Caching & Queues' },
      { time: '03:15 PM', topic: 'Live Architecture Breakdown & Q&A' },
      { time: '04:00 PM', topic: 'Student Networking & Refreshments' },
    ],
  },
  {
    id: 'ev-2',
    title: 'IEEE Week – Closing Ceremony & Project Awards',
    date: '20 Dec 2025, 11:00 AM',
    venue: 'NIU Main Auditorium',
    registered: '921 / 1,200',
    status: 'Open',
    schedule: [
      { time: '11:00 AM', topic: 'Exhibition of Top 20 Student Capstone Projects' },
      { time: '01:00 PM', topic: 'Award Distribution by Vice Chancellor' },
    ],
  },
  {
    id: 'ev-3',
    title: 'NIU Alumni Interaction & Placement Mentorship',
    date: '27 Dec 2025, 4:00 PM',
    venue: 'Hybrid • Auditorium & Online',
    registered: '268 / 500',
    status: 'Scheduled',
    schedule: [
      { time: '04:00 PM', topic: 'Panel with Class of 2022–2024 Software Engineers' },
      { time: '05:00 PM', topic: '1-on-1 Mock Interview Signups' },
    ],
  },
];
