
import { User } from './types';
import { saveToLocalStorage, getFromLocalStorage } from './storageUtils';
import { generateUsers } from './mockDataGenerator';
import { faker } from '@faker-js/faker';

// Clear any legacy insecure password storage on module load
if (typeof window !== 'undefined') {
  localStorage.removeItem('userPasswords');
}

// Initial mock data
export const users: User[] = generateUsers();

export const getAllUsers = (): User[] => {
  const storedUsers = getFromLocalStorage('users');
  if (storedUsers) {
    // Convert string dates back to Date objects
    return storedUsers.map((user: any) => ({
      ...user,
      createdAt: new Date(user.createdAt)
    }));
  }
  return users;
};

export const addUser = (user: Omit<User, 'id' | 'createdAt'>): User => {
  // Create a new user object (passwords are handled by Supabase Auth, not stored locally)
  const newUser = {
    id: faker.string.uuid(),
    name: user.name,
    email: user.email,
    role: user.role,
    mobile: user.mobile || '',
    createdAt: new Date()
  };
  
  const currentUsers = getAllUsers();
  const updatedUsers = [...currentUsers, newUser];
  
  // Save users to localStorage (no passwords stored)
  saveToLocalStorage('users', updatedUsers);
  
  return newUser;
};

export const updateUser = (updatedUser: User): boolean => {
  // Remove password from user object if present (security measure)
  const { password, ...userWithoutPassword } = updatedUser;
  
  const currentUsers = getAllUsers();
  const updatedUsers = currentUsers.map(user => 
    user.id === updatedUser.id ? userWithoutPassword : user
  );
  
  return saveToLocalStorage('users', updatedUsers);
};

export const deleteUser = (id: string): boolean => {
  const currentUsers = getAllUsers();
  const updatedUsers = currentUsers.filter(user => user.id !== id);
  
  return saveToLocalStorage('users', updatedUsers);
};

// Note: Password management is now handled entirely by Supabase Auth
// The following legacy functions have been removed for security:
// - updateUserPassword: Passwords should only be changed via Supabase Auth
// - getUserPassword: Never store or retrieve passwords locally
// - authenticateUser: Use supabase.auth.signInWithPassword instead
