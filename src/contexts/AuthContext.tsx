import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import {
  User as FirebaseUser,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { User } from '../types';

interface AuthContextType {
  currentUser: User | null;
  firebaseUser: FirebaseUser | null;
  login: (email: string, password: string) => Promise<void>;
  signIn: (email: string, password: string, isAdmin?: boolean) => Promise<void>;
  signUp: (email: string, password: string, userData: Partial<User>) => Promise<void>;
  register: (email: string, password: string, userData: Partial<User>) => Promise<void>;
  logout: () => Promise<void>;
  loading: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Helper function to validate and clean user data
const validateUserData = (userData: any): any => {
  const cleanData: any = {};
  
  // Only include defined, non-null values
  if (userData.id && typeof userData.id === 'string') cleanData.id = userData.id;
  if (userData.email && typeof userData.email === 'string') cleanData.email = userData.email;
  if (userData.name && typeof userData.name === 'string') cleanData.name = userData.name;
  if (userData.role && typeof userData.role === 'string') cleanData.role = userData.role;
  if (userData.department && typeof userData.department === 'string') cleanData.department = userData.department;
  if (userData.studentId && typeof userData.studentId === 'string') cleanData.studentId = userData.studentId;
  if (userData.photoURL && typeof userData.photoURL === 'string') cleanData.photoURL = userData.photoURL;
  if (typeof userData.isActive === 'boolean') cleanData.isActive = userData.isActive;
  
  // Use server timestamp for dates
  cleanData.createdAt = serverTimestamp();
  cleanData.lastLogin = serverTimestamp();
  
  return cleanData;
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);

  const isAdmin = currentUser?.role === 'admin' || 
                  currentUser?.email === 'hinoriocumica11@gmail.com' ||
                  currentUser?.email === 'narutoland11@gmail.com';

  const login = async (email: string, password: string) => {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      await loadUserData(result.user.uid);
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const register = async (email: string, password: string, userData: Partial<User>) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update Firebase Auth profile
      if (userData.name) {
        await updateProfile(result.user, {
          displayName: userData.name
        });
      }

      // Create user document in Firestore
      const newUser: User = {
        id: result.user.uid,
        email: result.user.email || email,
        name: userData.name || result.user.displayName || email.split('@')[0],
        role: (email === 'hinoriocumica11@gmail.com' || email === 'narutoland11@gmail.com') ? 'admin' : 'student',
        department: userData.department,
        studentId: userData.studentId,
        createdAt: new Date(),
        isActive: true,
        photoURL: result.user.photoURL || undefined
      };

      // Validate and clean data before saving
      const cleanUserData = validateUserData(newUser);
      await setDoc(doc(db, 'users', result.user.uid), cleanUserData);
      
      setCurrentUser(newUser);
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  };

  // Nova função signIn para login unificado
  const signIn = async (email: string, password: string, isAdmin: boolean = false) => {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      await loadUserData(result.user.uid);
      
      // Se for login admin, verificar se o usuário tem permissões
      if (isAdmin) {
        const userDoc = await getDoc(doc(db, 'users', result.user.uid));
        const userData = userDoc.data();
        if (!userData || userData.role !== 'admin') {
          await signOut(auth);
          throw new Error('Acesso administrativo negado');
        }
      }
    } catch (error) {
      console.error('SignIn error:', error);
      throw error;
    }
  };

  // Nova função signUp para registro
  const signUp = async (email: string, password: string, userData: Partial<User>) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update Firebase Auth profile
      if (userData.name) {
        await updateProfile(result.user, {
          displayName: userData.name
        });
      }

      // Create user document in Firestore
      const newUser: User = {
        id: result.user.uid,
        email: result.user.email || email,
        name: userData.name || result.user.displayName || email.split('@')[0],
        role: userData.role || 'user', // Usuários comuns sempre têm role 'user'
        department: userData.department,
        phone: userData.phone,
        createdAt: new Date(),
        isActive: true,
        photoURL: result.user.photoURL || undefined
      };

      // Validate and clean data before saving
      const cleanUserData = validateUserData(newUser);
      await setDoc(doc(db, 'users', result.user.uid), cleanUserData);
      
      setCurrentUser(newUser);
    } catch (error) {
      console.error('SignUp error:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setCurrentUser(null);
      setFirebaseUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const loadUserData = async (uid: string) => {
    try {
      const userDoc = await getDoc(doc(db, 'users', uid));
      if (userDoc.exists()) {
        const userData = userDoc.data();
        // Convert Firestore data back to proper format
        const user: User = {
          id: userData.id || uid,
          email: userData.email || '',
          name: userData.name || '',
          role: userData.role || 'student',
          department: userData.department,
          studentId: userData.studentId,
          photoURL: userData.photoURL,
          createdAt: userData.createdAt ? new Date(userData.createdAt) : new Date(),
          lastLogin: userData.lastLogin ? new Date(userData.lastLogin) : undefined,
          isActive: userData.isActive !== false
        };
        setCurrentUser(user);
      } else {
        // Create user document if it doesn't exist
        const firebaseUser = auth.currentUser;
        if (firebaseUser && firebaseUser.email) {
          const newUser: User = {
            id: uid,
            email: firebaseUser.email,
            name: firebaseUser.displayName || firebaseUser.email.split('@')[0],
            role: (firebaseUser.email === 'hinoriocumica11@gmail.com' || firebaseUser.email === 'narutoland11@gmail.com') ? 'admin' : 'student',
            createdAt: new Date(),
            lastLogin: new Date(),
            isActive: true,
            photoURL: firebaseUser.photoURL || undefined
          };
          
          // Use the validation helper
          const cleanUserData = validateUserData(newUser);
          await setDoc(doc(db, 'users', uid), cleanUserData);
          setCurrentUser(newUser);
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      // Set a minimal user state to prevent app crashes
      if (auth.currentUser) {
        setCurrentUser({
          id: uid,
          email: auth.currentUser.email || '',
          name: auth.currentUser.displayName || 'User',
          role: 'student',
          createdAt: new Date(),
          isActive: true
        });
      }
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setFirebaseUser(firebaseUser);
      if (firebaseUser) {
        await loadUserData(firebaseUser.uid);
      } else {
        setCurrentUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value: AuthContextType = {
    currentUser,
    firebaseUser,
    login,
    signIn,
    signUp,
    register,
    logout,
    loading,
    isAdmin
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
