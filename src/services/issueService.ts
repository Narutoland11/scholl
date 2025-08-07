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
import { Issue } from '../types';

export class IssueService {
  private static readonly COLLECTION_NAME = 'issues';

  // Criar novo problema/issue
  static async createIssue(issueData: Omit<Issue, 'id' | 'createdAt'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, this.COLLECTION_NAME), {
        ...issueData,
        createdAt: Timestamp.now()
      });
      return docRef.id;
    } catch (error) {
      console.error('Erro ao criar issue:', error);
      throw new Error('Falha ao reportar problema');
    }
  }

  // Buscar todos os issues
  static async getAllIssues(): Promise<Issue[]> {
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
        resolvedAt: doc.data().resolvedAt?.toDate() || undefined
      })) as Issue[];
    } catch (error) {
      console.error('Erro ao buscar issues:', error);
      throw new Error('Falha ao carregar problemas');
    }
  }

  // Buscar issues por status
  static async getIssuesByStatus(status: Issue['status']): Promise<Issue[]> {
    try {
      const q = query(
        collection(db, this.COLLECTION_NAME),
        where('status', '==', status),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        resolvedAt: doc.data().resolvedAt?.toDate() || undefined
      })) as Issue[];
    } catch (error) {
      console.error('Erro ao buscar issues por status:', error);
      throw new Error('Falha ao carregar problemas');
    }
  }

  // Buscar issues por usuário
  static async getIssuesByUser(userId: string): Promise<Issue[]> {
    try {
      const q = query(
        collection(db, this.COLLECTION_NAME),
        where('reportedBy', '==', userId),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        resolvedAt: doc.data().resolvedAt?.toDate() || undefined
      })) as Issue[];
    } catch (error) {
      console.error('Erro ao buscar issues do usuário:', error);
      throw new Error('Falha ao carregar seus problemas');
    }
  }

  // Atualizar issue
  static async updateIssue(issueId: string, updateData: Partial<Issue>): Promise<void> {
    try {
      const issueRef = doc(db, this.COLLECTION_NAME, issueId);
      const dataToUpdate = { ...updateData };
      
      // Se está sendo resolvido, adicionar timestamp
      if (updateData.status === 'resolved' && !updateData.resolvedAt) {
        (dataToUpdate as any).resolvedAt = Timestamp.now();
      }
      
      await updateDoc(issueRef, dataToUpdate);
    } catch (error) {
      console.error('Erro ao atualizar issue:', error);
      throw new Error('Falha ao atualizar problema');
    }
  }

  // Deletar issue
  static async deleteIssue(issueId: string): Promise<void> {
    try {
      await deleteDoc(doc(db, this.COLLECTION_NAME, issueId));
    } catch (error) {
      console.error('Erro ao deletar issue:', error);
      throw new Error('Falha ao deletar problema');
    }
  }

  // Atribuir issue a um técnico
  static async assignIssue(issueId: string, assignedTo: string): Promise<void> {
    try {
      await this.updateIssue(issueId, {
        assignedTo,
        status: 'in-progress'
      });
    } catch (error) {
      console.error('Erro ao atribuir issue:', error);
      throw new Error('Falha ao atribuir problema');
    }
  }

  // Resolver issue
  static async resolveIssue(issueId: string, resolution?: string): Promise<void> {
    try {
      const updateData: Partial<Issue> = {
        status: 'resolved',
        resolvedAt: new Date()
      };
      
      if (resolution) {
        (updateData as any).resolution = resolution;
      }
      
      await this.updateIssue(issueId, updateData);
    } catch (error) {
      console.error('Erro ao resolver issue:', error);
      throw new Error('Falha ao resolver problema');
    }
  }

  // Buscar estatísticas de issues
  static async getIssueStats(): Promise<{
    total: number;
    open: number;
    inProgress: number;
    resolved: number;
    closed: number;
    byPriority: { [key: string]: number };
  }> {
    try {
      const issues = await this.getAllIssues();
      
      const stats = {
        total: issues.length,
        open: issues.filter(i => i.status === 'open').length,
        inProgress: issues.filter(i => i.status === 'in-progress').length,
        resolved: issues.filter(i => i.status === 'resolved').length,
        closed: issues.filter(i => i.status === 'closed').length,
        byPriority: {
          low: issues.filter(i => i.priority === 'low').length,
          medium: issues.filter(i => i.priority === 'medium').length,
          high: issues.filter(i => i.priority === 'high').length,
          critical: issues.filter(i => i.priority === 'critical').length
        }
      };
      
      return stats;
    } catch (error) {
      console.error('Erro ao calcular estatísticas:', error);
      throw new Error('Falha ao carregar estatísticas');
    }
  }

  // Listener em tempo real para issues
  static subscribeToIssues(callback: (issues: Issue[]) => void): () => void {
    const q = query(
      collection(db, this.COLLECTION_NAME),
      orderBy('createdAt', 'desc')
    );
    
    return onSnapshot(q, (querySnapshot) => {
      const issues = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        resolvedAt: doc.data().resolvedAt?.toDate() || undefined
      })) as Issue[];
      
      callback(issues);
    });
  }
}
