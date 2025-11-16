export interface DiaryEntry {
  id: string;
  title: string;
  description: string;
  photoUris: string[]; // Mudado de photoUri para photoUris (array)
  createdAt: string;
}

export interface AuthContextType {
  isAuthenticated: boolean;
  hasPin: boolean;
  createPin: (pin: string) => Promise<boolean>;
  validatePin: (pin: string) => Promise<boolean>;
  logout: () => void;
  resetPin: () => Promise<void>;
}
