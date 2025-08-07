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
import { Reservation } from '../types';

export class ReservationService {
  private static readonly COLLECTION_NAME = 'reservations';

  // Criar nova reserva
  static async createReservation(reservationData: Omit<Reservation, 'id' | 'createdAt'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, this.COLLECTION_NAME), {
        ...reservationData,
        createdAt: Timestamp.now(),
        date: Timestamp.fromDate(reservationData.date)
      });
      return docRef.id;
    } catch (error) {
      console.error('Erro ao criar reserva:', error);
      throw new Error('Falha ao criar reserva');
    }
  }

  // Buscar reservas do usuário
  static async getUserReservations(userId: string): Promise<Reservation[]> {
    try {
      const q = query(
        collection(db, this.COLLECTION_NAME),
        where('userId', '==', userId),
        orderBy('date', 'desc')
      );
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().date.toDate(),
        createdAt: doc.data().createdAt.toDate()
      })) as Reservation[];
    } catch (error) {
      console.error('Erro ao buscar reservas do usuário:', error);
      throw new Error('Falha ao carregar reservas');
    }
  }

  // Buscar reservas por data
  static async getReservationsByDate(date: Date): Promise<Reservation[]> {
    try {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      const q = query(
        collection(db, this.COLLECTION_NAME),
        where('date', '>=', Timestamp.fromDate(startOfDay)),
        where('date', '<=', Timestamp.fromDate(endOfDay)),
        orderBy('date', 'asc')
      );
      
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().date.toDate(),
        createdAt: doc.data().createdAt.toDate()
      })) as Reservation[];
    } catch (error) {
      console.error('Erro ao buscar reservas por data:', error);
      throw new Error('Falha ao carregar reservas');
    }
  }

  // Atualizar status da reserva
  static async updateReservationStatus(reservationId: string, status: Reservation['status']): Promise<void> {
    try {
      const docRef = doc(db, this.COLLECTION_NAME, reservationId);
      await updateDoc(docRef, { status });
    } catch (error) {
      console.error('Erro ao atualizar status da reserva:', error);
      throw new Error('Falha ao atualizar reserva');
    }
  }

  // Cancelar reserva
  static async cancelReservation(reservationId: string): Promise<void> {
    try {
      await this.updateReservationStatus(reservationId, 'cancelled');
    } catch (error) {
      console.error('Erro ao cancelar reserva:', error);
      throw new Error('Falha ao cancelar reserva');
    }
  }

  // Verificar disponibilidade de computador
  static async checkComputerAvailability(
    computerNumber: number,
    date: Date,
    startTime: string,
    endTime: string,
    excludeReservationId?: string
  ): Promise<boolean> {
    try {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      const q = query(
        collection(db, this.COLLECTION_NAME),
        where('computerNumber', '==', computerNumber),
        where('date', '>=', Timestamp.fromDate(startOfDay)),
        where('date', '<=', Timestamp.fromDate(endOfDay)),
        where('status', 'in', ['pending', 'confirmed'])
      );

      const querySnapshot = await getDocs(q);
      
      for (const doc of querySnapshot.docs) {
        const reservation = doc.data();
        
        // Pular se for a mesma reserva (para edições)
        if (excludeReservationId && doc.id === excludeReservationId) {
          continue;
        }

        // Verificar sobreposição de horários
        if (this.hasTimeOverlap(startTime, endTime, reservation.startTime, reservation.endTime)) {
          return false;
        }
      }

      return true;
    } catch (error) {
      console.error('Erro ao verificar disponibilidade:', error);
      throw new Error('Falha ao verificar disponibilidade');
    }
  }

  // Verificar sobreposição de horários
  private static hasTimeOverlap(
    start1: string,
    end1: string,
    start2: string,
    end2: string
  ): boolean {
    const [h1, m1] = start1.split(':').map(Number);
    const [h2, m2] = end1.split(':').map(Number);
    const [h3, m3] = start2.split(':').map(Number);
    const [h4, m4] = end2.split(':').map(Number);

    const start1Minutes = h1 * 60 + m1;
    const end1Minutes = h2 * 60 + m2;
    const start2Minutes = h3 * 60 + m3;
    const end2Minutes = h4 * 60 + m4;

    return !(end1Minutes <= start2Minutes || start1Minutes >= end2Minutes);
  }

  // Buscar reservas ativas (em andamento)
  static async getActiveReservations(): Promise<Reservation[]> {
    try {
      const now = new Date();
      const today = new Date(now);
      today.setHours(0, 0, 0, 0);
      const endOfDay = new Date(now);
      endOfDay.setHours(23, 59, 59, 999);

      const q = query(
        collection(db, this.COLLECTION_NAME),
        where('status', '==', 'confirmed'),
        where('date', '>=', Timestamp.fromDate(today)),
        where('date', '<=', Timestamp.fromDate(endOfDay))
      );

      const querySnapshot = await getDocs(q);
      const reservations = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().date.toDate(),
        createdAt: doc.data().createdAt.toDate()
      })) as Reservation[];

      // Filtrar reservas que estão em andamento agora
      const currentTime = now.getHours() * 60 + now.getMinutes();
      
      return reservations.filter(reservation => {
        const [startHour, startMin] = reservation.startTime.split(':').map(Number);
        const [endHour, endMin] = reservation.endTime.split(':').map(Number);
        const startMinutes = startHour * 60 + startMin;
        const endMinutes = endHour * 60 + endMin;
        
        return currentTime >= startMinutes && currentTime < endMinutes;
      });
    } catch (error) {
      console.error('Erro ao buscar reservas ativas:', error);
      throw new Error('Falha ao carregar reservas ativas');
    }
  }

  // Listener em tempo real para reservas do usuário
  static subscribeToUserReservations(
    userId: string,
    callback: (reservations: Reservation[]) => void
  ): () => void {
    const q = query(
      collection(db, this.COLLECTION_NAME),
      where('userId', '==', userId),
      orderBy('date', 'desc')
    );

    return onSnapshot(q, (querySnapshot) => {
      const reservations = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().date.toDate(),
        createdAt: doc.data().createdAt.toDate()
      })) as Reservation[];
      
      callback(reservations);
    });
  }

  // Obter estatísticas do usuário
  static async getUserStats(userId: string): Promise<{
    totalReservations: number;
    completedSessions: number;
    cancelledReservations: number;
    averageSessionTime: number;
  }> {
    try {
      const reservations = await this.getUserReservations(userId);
      
      const totalReservations = reservations.length;
      const completedSessions = reservations.filter(r => r.status === 'completed').length;
      const cancelledReservations = reservations.filter(r => r.status === 'cancelled').length;
      
      // Calcular tempo médio de sessão
      const completedReservations = reservations.filter(r => r.status === 'completed');
      let totalMinutes = 0;
      
      completedReservations.forEach(reservation => {
        const [startHour, startMin] = reservation.startTime.split(':').map(Number);
        const [endHour, endMin] = reservation.endTime.split(':').map(Number);
        const sessionMinutes = (endHour * 60 + endMin) - (startHour * 60 + startMin);
        totalMinutes += sessionMinutes;
      });
      
      const averageSessionTime = completedReservations.length > 0 
        ? Math.round(totalMinutes / completedReservations.length) 
        : 0;

      return {
        totalReservations,
        completedSessions,
        cancelledReservations,
        averageSessionTime
      };
    } catch (error) {
      console.error('Erro ao calcular estatísticas:', error);
      throw new Error('Falha ao carregar estatísticas');
    }
  }
}
