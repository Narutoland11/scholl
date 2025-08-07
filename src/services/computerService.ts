import {
  collection,
  doc,
  addDoc,
  updateDoc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  Timestamp
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Computer } from '../types';

export class ComputerService {
  private static readonly COLLECTION_NAME = 'computers';

  // Buscar todos os computadores
  static async getAllComputers(): Promise<Computer[]> {
    try {
      const q = query(collection(db, this.COLLECTION_NAME), orderBy('number', 'asc'));
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        lastMaintenance: doc.data().lastMaintenance?.toDate()
      })) as Computer[];
    } catch (error) {
      console.error('Erro ao buscar computadores:', error);
      throw new Error('Falha ao carregar computadores');
    }
  }

  // Buscar computadores disponíveis
  static async getAvailableComputers(): Promise<Computer[]> {
    try {
      const q = query(
        collection(db, this.COLLECTION_NAME),
        where('status', '==', 'available'),
        orderBy('number', 'asc')
      );
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        lastMaintenance: doc.data().lastMaintenance?.toDate()
      })) as Computer[];
    } catch (error) {
      console.error('Erro ao buscar computadores disponíveis:', error);
      throw new Error('Falha ao carregar computadores disponíveis');
    }
  }

  // Buscar computador por número
  static async getComputerByNumber(number: number): Promise<Computer | null> {
    try {
      const q = query(
        collection(db, this.COLLECTION_NAME),
        where('number', '==', number)
      );
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        return null;
      }
      
      const doc = querySnapshot.docs[0];
      return {
        id: doc.id,
        ...doc.data(),
        lastMaintenance: doc.data().lastMaintenance?.toDate()
      } as Computer;
    } catch (error) {
      console.error('Erro ao buscar computador:', error);
      throw new Error('Falha ao carregar computador');
    }
  }

  // Atualizar status do computador
  static async updateComputerStatus(
    computerId: string, 
    status: Computer['status'],
    currentUserId?: string
  ): Promise<void> {
    try {
      const docRef = doc(db, this.COLLECTION_NAME, computerId);
      const updateData: any = { status };
      
      if (currentUserId !== undefined) {
        updateData.currentUserId = currentUserId;
      } else if (currentUserId === null) {
        updateData.currentUserId = null;
      }
      
      await updateDoc(docRef, updateData);
    } catch (error) {
      console.error('Erro ao atualizar status do computador:', error);
      throw new Error('Falha ao atualizar computador');
    }
  }

  // Ocupar computador
  static async occupyComputer(computerNumber: number, userId: string): Promise<void> {
    try {
      const computer = await this.getComputerByNumber(computerNumber);
      if (!computer) {
        throw new Error('Computador não encontrado');
      }
      
      if (computer.status !== 'available' && computer.status !== 'reserved') {
        throw new Error('Computador não está disponível');
      }
      
      await this.updateComputerStatus(computer.id, 'occupied', userId);
    } catch (error) {
      console.error('Erro ao ocupar computador:', error);
      throw error;
    }
  }

  // Liberar computador
  static async releaseComputer(computerNumber: number): Promise<void> {
    try {
      const computer = await this.getComputerByNumber(computerNumber);
      if (!computer) {
        throw new Error('Computador não encontrado');
      }
      
      await this.updateComputerStatus(computer.id, 'available', undefined);
    } catch (error) {
      console.error('Erro ao liberar computador:', error);
      throw error;
    }
  }

  // Reservar computador
  static async reserveComputer(computerNumber: number, userId: string): Promise<void> {
    try {
      const computer = await this.getComputerByNumber(computerNumber);
      if (!computer) {
        throw new Error('Computador não encontrado');
      }
      
      if (computer.status !== 'available') {
        throw new Error('Computador não está disponível para reserva');
      }
      
      await this.updateComputerStatus(computer.id, 'reserved', userId);
    } catch (error) {
      console.error('Erro ao reservar computador:', error);
      throw error;
    }
  }

  // Colocar computador em manutenção
  static async setComputerMaintenance(computerNumber: number): Promise<void> {
    try {
      const computer = await this.getComputerByNumber(computerNumber);
      if (!computer) {
        throw new Error('Computador não encontrado');
      }
      
      await this.updateComputerStatus(computer.id, 'maintenance');
      
      // Atualizar data da última manutenção
      const docRef = doc(db, this.COLLECTION_NAME, computer.id);
      await updateDoc(docRef, {
        lastMaintenance: Timestamp.now()
      });
    } catch (error) {
      console.error('Erro ao colocar computador em manutenção:', error);
      throw error;
    }
  }

  // Obter estatísticas dos computadores
  static async getComputerStats(): Promise<{
    total: number;
    available: number;
    occupied: number;
    maintenance: number;
    reserved: number;
  }> {
    try {
      const computers = await this.getAllComputers();
      
      const stats = {
        total: computers.length,
        available: computers.filter(c => c.status === 'available').length,
        occupied: computers.filter(c => c.status === 'occupied').length,
        maintenance: computers.filter(c => c.status === 'maintenance').length,
        reserved: computers.filter(c => c.status === 'reserved').length
      };
      
      return stats;
    } catch (error) {
      console.error('Erro ao calcular estatísticas dos computadores:', error);
      throw new Error('Falha ao carregar estatísticas');
    }
  }

  // Listener em tempo real para computadores
  static subscribeToComputers(callback: (computers: Computer[]) => void): () => void {
    const q = query(collection(db, this.COLLECTION_NAME), orderBy('number', 'asc'));

    return onSnapshot(q, (querySnapshot) => {
      const computers = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        lastMaintenance: doc.data().lastMaintenance?.toDate()
      })) as Computer[];
      
      callback(computers);
    });
  }

  // Buscar computadores por software
  static async getComputersBySoftware(software: string): Promise<Computer[]> {
    try {
      const computers = await this.getAllComputers();
      
      return computers.filter(computer => 
        computer.specifications.software.includes(software)
      );
    } catch (error) {
      console.error('Erro ao buscar computadores por software:', error);
      throw new Error('Falha ao buscar computadores');
    }
  }

  // Criar novo computador
  static async createComputer(computerData: Omit<Computer, 'id'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, this.COLLECTION_NAME), {
        ...computerData,
        lastMaintenance: computerData.lastMaintenance ? Timestamp.fromDate(computerData.lastMaintenance) : null
      });
      return docRef.id;
    } catch (error) {
      console.error('Erro ao criar computador:', error);
      throw new Error('Falha ao criar computador');
    }
  }

  // Atualizar computador
  static async updateComputer(computerId: string, computerData: Partial<Computer>): Promise<void> {
    try {
      const docRef = doc(db, this.COLLECTION_NAME, computerId);
      const updateData = {
        ...computerData,
        lastMaintenance: computerData.lastMaintenance ? Timestamp.fromDate(computerData.lastMaintenance) : null
      };
      delete updateData.id; // Remove ID do update
      await updateDoc(docRef, updateData);
    } catch (error) {
      console.error('Erro ao atualizar computador:', error);
      throw new Error('Falha ao atualizar computador');
    }
  }

  // Deletar computador
  static async deleteComputer(computerId: string): Promise<void> {
    try {
      const docRef = doc(db, this.COLLECTION_NAME, computerId);
      await updateDoc(docRef, { 
        status: 'maintenance',
        deleted: true,
        deletedAt: Timestamp.now()
      });
    } catch (error) {
      console.error('Erro ao deletar computador:', error);
      throw new Error('Falha ao deletar computador');
    }
  }

  // Inicializar computadores padrão (para desenvolvimento)
  static async initializeDefaultComputers(): Promise<void> {
    try {
      const existingComputers = await this.getAllComputers();
      if (existingComputers.length > 0) {
        return; // Já existem computadores
      }

      const defaultComputers = [
        {
          number: 1,
          status: 'available' as const,
          specifications: {
            cpu: 'Intel Core i5-10400',
            ram: '8GB DDR4',
            os: 'Windows 11',
            software: ['Microsoft Office', 'SPSS', 'R Studio']
          }
        },
        {
          number: 2,
          status: 'available' as const,
          specifications: {
            cpu: 'Intel Core i7-10700',
            ram: '16GB DDR4',
            os: 'Windows 11',
            software: ['Microsoft Office', 'Python', 'SPSS', 'Matlab']
          }
        },
        {
          number: 3,
          status: 'available' as const,
          specifications: {
            cpu: 'Intel Core i5-10400',
            ram: '8GB DDR4',
            os: 'Windows 11',
            software: ['Microsoft Office', 'ImageJ', 'R Studio']
          }
        },
        {
          number: 4,
          status: 'maintenance' as const,
          specifications: {
            cpu: 'Intel Core i7-10700',
            ram: '16GB DDR4',
            os: 'Windows 11',
            software: ['Microsoft Office', 'AutoCAD', 'SolidWorks']
          }
        },
        {
          number: 5,
          status: 'available' as const,
          specifications: {
            cpu: 'Intel Core i9-10900',
            ram: '32GB DDR4',
            os: 'Windows 11',
            software: ['Microsoft Office', 'Matlab', 'Python', 'R Studio', 'SPSS']
          }
        }
      ];

      for (const computer of defaultComputers) {
        await addDoc(collection(db, this.COLLECTION_NAME), computer);
      }

      console.log('Computadores padrão inicializados com sucesso');
    } catch (error) {
      console.error('Erro ao inicializar computadores padrão:', error);
      throw new Error('Falha ao inicializar computadores');
    }
  }
}
