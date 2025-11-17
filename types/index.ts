export interface DiaryEntry {
  id: string;
  title: string;
  description: string;
  photoUris: string[]; // Mudado de photoUri para photoUris (array)
  createdAt: string;
}

export interface User {
  email: string;
  name: string;
  photoUri?: string;
  reminderTime?: string; // Horário do lembrete no formato "HH:mm"
  reminderEnabled?: boolean;
}

export interface AuthContextType {
  isAuthenticated: boolean;
  hasAccount: boolean;
  user: User | null;
  register: (email: string, password: string, name: string) => Promise<boolean>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  resetAccount: () => Promise<void>;
  updateUser: (user: User) => Promise<void>;
}
