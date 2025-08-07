import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  Timestamp,
  writeBatch
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { User } from '../types';

export class UserService {
  private static readonly COLLECTION_NAME = 'users';

  // Criar novo usuário
  static async createUser(userData: Omit<User, 'id' | 'createdAt'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, this.COLLECTION_NAME), {
        ...userData,
        createdAt: Timestamp.now(),
        lastLogin: null,
        isActive: true
      });
      return docRef.id;
    } catch (error) {
      console.error('Erro ao criar usuário:', error);
      throw new Error('Falha ao criar usuário');
    }
  }

  // Buscar todos os usuários
  static async getAllUsers(): Promise<User[]> {
    try {
      const q = query(
        collection(db, this.COLLECTION_NAME),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        lastLogin: doc.data().lastLogin?.toDate() || undefined
      })) as User[];
    } catch (error) {
      console.error('Erro ao buscar usuários:', error);
      throw new Error('Falha ao carregar usuários');
    }
  }

  // Buscar usuário por ID
  static async getUserById(userId: string): Promise<User | null> {
    try {
      const docRef = doc(db, this.COLLECTION_NAME, userId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return {
          id: docSnap.id,
          ...docSnap.data(),
          createdAt: docSnap.data().createdAt?.toDate() || new Date(),
          lastLogin: docSnap.data().lastLogin?.toDate() || undefined
        } as User;
      }
      
      return null;
    } catch (error) {
      console.error('Erro ao buscar usuário:', error);
      throw new Error('Falha ao carregar usuário');
    }
  }

  // Buscar usuário por email
  static async getUserByEmail(email: string): Promise<User | null> {
    try {
      const q = query(
        collection(db, this.COLLECTION_NAME),
        where('email', '==', email)
      );
      
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        return {
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate() || new Date(),
          lastLogin: doc.data().lastLogin?.toDate() || undefined
        } as User;
      }
      
      return null;
    } catch (error) {
      console.error('Erro ao buscar usuário por email:', error);
      throw new Error('Falha ao carregar usuário');
    }
  }

  // Buscar usuários por role
  static async getUsersByRole(role: User['role']): Promise<User[]> {
    try {
      const q = query(
        collection(db, this.COLLECTION_NAME),
        where('role', '==', role),
        orderBy('name', 'asc')
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        lastLogin: doc.data().lastLogin?.toDate() || undefined
      })) as User[];
    } catch (error) {
      console.error('Erro ao buscar usuários por role:', error);
      throw new Error('Falha ao carregar usuários');
    }
  }

  // Buscar usuários ativos
  static async getActiveUsers(): Promise<User[]> {
    try {
      const q = query(
        collection(db, this.COLLECTION_NAME),
        where('isActive', '==', true),
        orderBy('name', 'asc')
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        lastLogin: doc.data().lastLogin?.toDate() || undefined
      })) as User[];
    } catch (error) {
      console.error('Erro ao buscar usuários ativos:', error);
      throw new Error('Falha ao carregar usuários ativos');
    }
  }

  // Atualizar usuário
  static async updateUser(userId: string, updateData: Partial<User>): Promise<void> {
    try {
      const userRef = doc(db, this.COLLECTION_NAME, userId);
      const dataToUpdate = { ...updateData };
      
      // Remover campos que não devem ser atualizados diretamente
      delete (dataToUpdate as any).id;
      delete (dataToUpdate as any).createdAt;
      
      await updateDoc(userRef, dataToUpdate);
    } catch (error) {
      console.error('Erro ao atualizar usuário:', error);
      throw new Error('Falha ao atualizar usuário');
    }
  }

  // Deletar usuário (desativar)
  static async deleteUser(userId: string): Promise<void> {
    try {
      await this.updateUser(userId, { isActive: false });
    } catch (error) {
      console.error('Erro ao deletar usuário:', error);
      throw new Error('Falha ao deletar usuário');
    }
  }

  // Ativar/Desativar usuário
  static async toggleUserStatus(userId: string): Promise<void> {
    try {
      const user = await this.getUserById(userId);
      if (user) {
        await this.updateUser(userId, { isActive: !user.isActive });
      }
    } catch (error) {
      console.error('Erro ao alterar status do usuário:', error);
      throw new Error('Falha ao alterar status do usuário');
    }
  }

  // Atualizar último login
  static async updateLastLogin(userId: string): Promise<void> {
    try {
      await this.updateUser(userId, { lastLogin: new Date() });
    } catch (error) {
      console.error('Erro ao atualizar último login:', error);
      // Não lançar erro para não interromper o login
    }
  }

  // Buscar estatísticas de usuários
  static async getUserStats(): Promise<{
    total: number;
    active: number;
    inactive: number;
    byRole: { [key: string]: number };
    byDepartment: { [key: string]: number };
    recentLogins: number; // últimas 24h
  }> {
    try {
      const users = await this.getAllUsers();
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      
      const stats = {
        total: users.length,
        active: users.filter(u => u.isActive).length,
        inactive: users.filter(u => !u.isActive).length,
        byRole: {},
        byDepartment: {},
        recentLogins: users.filter(u => 
          u.lastLogin && u.lastLogin > yesterday
        ).length
      };
      
      // Calcular por role
      users.forEach(user => {
        (stats.byRole as any)[user.role] = ((stats.byRole as any)[user.role] || 0) + 1;
        if (user.department) {
          (stats.byDepartment as any)[user.department] = ((stats.byDepartment as any)[user.department] || 0) + 1;
        }
      });
      
      return stats;
    } catch (error) {
      console.error('Erro ao calcular estatísticas:', error);
      throw new Error('Falha ao carregar estatísticas');
    }
  }

  // Buscar usuários com login recente
  static async getRecentActiveUsers(hours: number = 24): Promise<User[]> {
    try {
      const cutoffTime = new Date();
      cutoffTime.setHours(cutoffTime.getHours() - hours);
      
      const users = await this.getActiveUsers();
      return users.filter(user => 
        user.lastLogin && user.lastLogin > cutoffTime
      ).sort((a, b) => 
        (b.lastLogin?.getTime() || 0) - (a.lastLogin?.getTime() || 0)
      );
    } catch (error) {
      console.error('Erro ao buscar usuários ativos recentes:', error);
      throw new Error('Falha ao carregar usuários ativos');
    }
  }

  // Buscar usuários por departamento
  static async getUsersByDepartment(department: string): Promise<User[]> {
    try {
      const q = query(
        collection(db, this.COLLECTION_NAME),
        where('department', '==', department),
        where('isActive', '==', true),
        orderBy('name', 'asc')
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        lastLogin: doc.data().lastLogin?.toDate() || undefined
      })) as User[];
    } catch (error) {
      console.error('Erro ao buscar usuários por departamento:', error);
      throw new Error('Falha ao carregar usuários do departamento');
    }
  }

  // Listener em tempo real para usuários
  static subscribeToUsers(callback: (users: User[]) => void): () => void {
    const q = query(
      collection(db, this.COLLECTION_NAME),
      orderBy('createdAt', 'desc')
    );
    
    return onSnapshot(q, (querySnapshot) => {
      const users = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        lastLogin: doc.data().lastLogin?.toDate() || undefined
      })) as User[];
      
      callback(users);
    });
  }

  // Buscar administradores
  static async getAdmins(): Promise<User[]> {
    try {
      return await this.getUsersByRole('admin');
    } catch (error) {
      console.error('Erro ao buscar administradores:', error);
      throw new Error('Falha ao carregar administradores');
    }
  }

  // Verificar se usuário é admin
  static async isAdmin(userId: string): Promise<boolean> {
    try {
      const user = await this.getUserById(userId);
      return user?.role === 'admin' || false;
    } catch (error) {
      console.error('Erro ao verificar permissões:', error);
      return false;
    }
  }

  // Promover usuário para admin
  static async promoteToAdmin(userId: string): Promise<void> {
    try {
      await this.updateUser(userId, { role: 'admin' });
    } catch (error) {
      console.error('Erro ao promover usuário:', error);
      throw new Error('Falha ao promover usuário');
    }
  }

  // Rebaixar admin para usuário
  static async demoteFromAdmin(userId: string): Promise<void> {
    try {
      await this.updateUser(userId, { role: 'user' });
    } catch (error) {
      console.error('Erro ao rebaixar usuário:', error);
      throw new Error('Falha ao rebaixar usuário');
    }
  }
}
