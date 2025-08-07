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
import { Schedule } from '../types';

export class ScheduleService {
  private static readonly COLLECTION_NAME = 'schedules';

  // Criar nova escala
  static async createSchedule(scheduleData: Omit<Schedule, 'id'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, this.COLLECTION_NAME), {
        ...scheduleData,
        date: Timestamp.fromDate(scheduleData.date)
      });
      return docRef.id;
    } catch (error) {
      console.error('Erro ao criar escala:', error);
      throw new Error('Falha ao criar escala');
    }
  }

  // Buscar todas as escalas
  static async getAllSchedules(): Promise<Schedule[]> {
    try {
      const q = query(
        collection(db, this.COLLECTION_NAME),
        orderBy('date', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().date?.toDate() || new Date()
      })) as Schedule[];
    } catch (error) {
      console.error('Erro ao buscar escalas:', error);
      throw new Error('Falha ao carregar escalas');
    }
  }

  // Buscar escalas por período
  static async getSchedulesByPeriod(startDate: Date, endDate: Date): Promise<Schedule[]> {
    try {
      const q = query(
        collection(db, this.COLLECTION_NAME),
        where('date', '>=', Timestamp.fromDate(startDate)),
        where('date', '<=', Timestamp.fromDate(endDate)),
        orderBy('date', 'asc')
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().date?.toDate() || new Date()
      })) as Schedule[];
    } catch (error) {
      console.error('Erro ao buscar escalas por período:', error);
      throw new Error('Falha ao carregar escalas do período');
    }
  }

  // Buscar escalas por monitor
  static async getSchedulesByMonitor(monitorId: string): Promise<Schedule[]> {
    try {
      const q = query(
        collection(db, this.COLLECTION_NAME),
        where('monitorId', '==', monitorId),
        orderBy('date', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().date?.toDate() || new Date()
      })) as Schedule[];
    } catch (error) {
      console.error('Erro ao buscar escalas do monitor:', error);
      throw new Error('Falha ao carregar escalas do monitor');
    }
  }

  // Buscar escalas de hoje
  static async getTodaySchedules(): Promise<Schedule[]> {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      return await this.getSchedulesByPeriod(today, tomorrow);
    } catch (error) {
      console.error('Erro ao buscar escalas de hoje:', error);
      throw new Error('Falha ao carregar escalas de hoje');
    }
  }

  // Buscar monitor atual (quem está de plantão agora)
  static async getCurrentMonitor(): Promise<Schedule | null> {
    try {
      const todaySchedules = await this.getTodaySchedules();
      const now = new Date();
      const currentTime = now.getHours() * 60 + now.getMinutes();
      
      const activeSchedule = todaySchedules.find(schedule => {
        const [startHour, startMin] = schedule.startTime.split(':').map(Number);
        const [endHour, endMin] = schedule.endTime.split(':').map(Number);
        const startMinutes = startHour * 60 + startMin;
        const endMinutes = endHour * 60 + endMin;
        
        return currentTime >= startMinutes && currentTime < endMinutes && 
               schedule.status === 'scheduled';
      });
      
      return activeSchedule || null;
    } catch (error) {
      console.error('Erro ao buscar monitor atual:', error);
      return null;
    }
  }

  // Atualizar escala
  static async updateSchedule(scheduleId: string, updateData: Partial<Schedule>): Promise<void> {
    try {
      const scheduleRef = doc(db, this.COLLECTION_NAME, scheduleId);
      const dataToUpdate = { ...updateData };
      
      if (updateData.date) {
        (dataToUpdate as any).date = Timestamp.fromDate(updateData.date);
      }
      
      await updateDoc(scheduleRef, dataToUpdate);
    } catch (error) {
      console.error('Erro ao atualizar escala:', error);
      throw new Error('Falha ao atualizar escala');
    }
  }

  // Deletar escala
  static async deleteSchedule(scheduleId: string): Promise<void> {
    try {
      await deleteDoc(doc(db, this.COLLECTION_NAME, scheduleId));
    } catch (error) {
      console.error('Erro ao deletar escala:', error);
      throw new Error('Falha ao deletar escala');
    }
  }

  // Verificar conflitos de horário
  static async checkScheduleConflict(
    monitorId: string,
    date: Date,
    startTime: string,
    endTime: string,
    excludeScheduleId?: string
  ): Promise<boolean> {
    try {
      const dayStart = new Date(date);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(date);
      dayEnd.setHours(23, 59, 59, 999);
      
      const schedules = await this.getSchedulesByPeriod(dayStart, dayEnd);
      
      const conflictingSchedules = schedules.filter(schedule => {
        if (excludeScheduleId && schedule.id === excludeScheduleId) {
          return false;
        }
        
        if (schedule.monitorId !== monitorId) {
          return false;
        }
        
        return this.timeRangesOverlap(
          startTime,
          endTime,
          schedule.startTime,
          schedule.endTime
        );
      });
      
      return conflictingSchedules.length > 0;
    } catch (error) {
      console.error('Erro ao verificar conflitos:', error);
      return false;
    }
  }

  // Verificar sobreposição de horários
  private static timeRangesOverlap(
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

  // Marcar escala como completada
  static async completeSchedule(scheduleId: string): Promise<void> {
    try {
      await this.updateSchedule(scheduleId, {
        status: 'completed'
      });
    } catch (error) {
      console.error('Erro ao completar escala:', error);
      throw new Error('Falha ao completar escala');
    }
  }

  // Cancelar escala
  static async cancelSchedule(scheduleId: string, reason?: string): Promise<void> {
    try {
      const updateData: Partial<Schedule> = {
        status: 'cancelled'
      };
      
      if (reason) {
        updateData.notes = `${updateData.notes || ''}\nCancelado: ${reason}`.trim();
      }
      
      await this.updateSchedule(scheduleId, updateData);
    } catch (error) {
      console.error('Erro ao cancelar escala:', error);
      throw new Error('Falha ao cancelar escala');
    }
  }

  // Buscar estatísticas de escalas
  static async getScheduleStats(): Promise<{
    total: number;
    scheduled: number;
    completed: number;
    cancelled: number;
    byShift: { [key: string]: number };
    byMonth: { [key: string]: number };
  }> {
    try {
      const schedules = await this.getAllSchedules();
      
      const stats = {
        total: schedules.length,
        scheduled: schedules.filter(s => s.status === 'scheduled').length,
        completed: schedules.filter(s => s.status === 'completed').length,
        cancelled: schedules.filter(s => s.status === 'cancelled').length,
        byShift: {
          morning: schedules.filter(s => s.shift === 'morning').length,
          afternoon: schedules.filter(s => s.shift === 'afternoon').length,
          evening: schedules.filter(s => s.shift === 'evening').length
        },
        byMonth: {}
      };
      
      // Calcular estatísticas por mês
      schedules.forEach(schedule => {
        const monthKey = schedule.date.toISOString().substring(0, 7); // YYYY-MM
        (stats.byMonth as any)[monthKey] = ((stats.byMonth as any)[monthKey] || 0) + 1;
      });
      
      return stats;
    } catch (error) {
      console.error('Erro ao calcular estatísticas:', error);
      throw new Error('Falha ao carregar estatísticas');
    }
  }

  // Listener em tempo real para escalas
  static subscribeToSchedules(callback: (schedules: Schedule[]) => void): () => void {
    const q = query(
      collection(db, this.COLLECTION_NAME),
      orderBy('date', 'desc')
    );
    
    return onSnapshot(q, (querySnapshot) => {
      const schedules = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().date?.toDate() || new Date()
      })) as Schedule[];
      
      callback(schedules);
    });
  }

  // Buscar próximas escalas (próximos 7 dias)
  static async getUpcomingSchedules(): Promise<Schedule[]> {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const nextWeek = new Date(today);
      nextWeek.setDate(nextWeek.getDate() + 7);
      
      return await this.getSchedulesByPeriod(today, nextWeek);
    } catch (error) {
      console.error('Erro ao buscar próximas escalas:', error);
      throw new Error('Falha ao carregar próximas escalas');
    }
  }
}
