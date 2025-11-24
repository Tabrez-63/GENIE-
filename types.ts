export enum Subject {
  PHYSICS = 'Physics',
  MATHS = 'Mathematics',
  CHEMISTRY = 'Chemistry',
  BIOLOGY = 'Biology',
  CS = 'Computer Science',
  GENERAL = 'General Science'
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  subject?: Subject;
  attachments?: string[]; // base64 images
  isThinking?: boolean;
  generatedImage?: string; // URL/Base64 of a generated diagram
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  subject: Subject;
  createdAt: number;
}
