export type AppUser = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: 'student' | 'admin';
  username?: string;
  blocked?: boolean;
  signupDate?: any;
  lastLogin?: any;
};

export type Semester = {
  id: string;
  name: string;
};

export type Subject = {
  id: string;
  name: string;
  semesterId: string;
  notesUrl?: string;
  syllabusUrl?: string;
  youtubeUrl?: string;
  pyqUrl?: string;
  practicalUrl?: string;
};

export type Video = {
  id: string;
  title: string;
  semesterId: string;
  subjectId: string;
  youtubeUrl: string;
  youtubeId: string;
  thumbnailUrl: string;
  duration?: string;
  description?: string;
  createdAt: any;
};

export type Test = {
  id: string;
  subjectId: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  duration: number; // in minutes
  passPercentage: number;
};

export type Question = {
  id: string;
  testId: string;
  questionText: string;
  option1: string;
  option2: string;
  option3: string;
  option4: string;
  correctAnswer: 'option1' | 'option2' | 'option3' | 'option4';
};
