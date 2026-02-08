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
