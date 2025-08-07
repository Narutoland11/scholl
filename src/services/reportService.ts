import { collection, query, where, getDocs, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { Reservation, Issue } from '../types';

export interface ReportData {
  period: {
    start: Date;
    end: Date;
  };
  totalReservations: number;
  completedSessions: number;
  cancelledReservations: number;
  averageSessionDuration: number;
  peakHours: Array<{ hour: number; count: number }>;
  computerUsage: Array<{ computerNumber: number; usage: number; hours: number }>;
  userActivity: Array<{ userId: string; userName: string; reservations: number; hours: number }>;
  dailyStats: Array<{ date: string; reservations: number; completed: number; cancelled: number }>;
}

export class ReportService {
  // Gerar relatório de uso por período
  static async generateUsageReport(startDate: Date, endDate: Date): Promise<ReportData> {
    try {
      const reservations = await this.getReservationsInPeriod(startDate, endDate);
      
      return {
        period: { start: startDate, end: endDate },
        totalReservations: reservations.length,
        completedSessions: reservations.filter(r => r.status === 'completed').length,
        cancelledReservations: reservations.filter(r => r.status === 'cancelled').length,
        averageSessionDuration: this.calculateAverageSessionDuration(reservations),
        peakHours: this.calculatePeakHours(reservations),
        computerUsage: this.calculateComputerUsage(reservations),
        userActivity: this.calculateUserActivity(reservations),
        dailyStats: this.calculateDailyStats(reservations)
      };
    } catch (error) {
      console.error('Erro ao gerar relatório:', error);
      throw new Error('Falha ao gerar relatório de uso');
    }
  }

  // Buscar reservas em um período
  private static async getReservationsInPeriod(startDate: Date, endDate: Date): Promise<Reservation[]> {
    const q = query(
      collection(db, 'reservations'),
      where('date', '>=', Timestamp.fromDate(startDate)),
      where('date', '<=', Timestamp.fromDate(endDate)),
      orderBy('date', 'desc')
    );

    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      date: doc.data().date.toDate(),
      createdAt: doc.data().createdAt?.toDate() || new Date()
    })) as Reservation[];
  }

  // Calcular duração média das sessões
  private static calculateAverageSessionDuration(reservations: Reservation[]): number {
    const completedReservations = reservations.filter(r => r.status === 'completed');
    if (completedReservations.length === 0) return 0;

    const totalMinutes = completedReservations.reduce((total, reservation) => {
      const [startHour, startMin] = reservation.startTime.split(':').map(Number);
      const [endHour, endMin] = reservation.endTime.split(':').map(Number);
      const duration = (endHour * 60 + endMin) - (startHour * 60 + startMin);
      return total + duration;
    }, 0);

    return Math.round(totalMinutes / completedReservations.length);
  }

  // Calcular horários de pico
  private static calculatePeakHours(reservations: Reservation[]): Array<{ hour: number; count: number }> {
    const hourCounts: { [key: number]: number } = {};

    reservations.forEach(reservation => {
      const [hour] = reservation.startTime.split(':').map(Number);
      hourCounts[hour] = (hourCounts[hour] || 0) + 1;
    });

    return Object.entries(hourCounts)
      .map(([hour, count]) => ({ hour: parseInt(hour), count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }

  // Calcular uso por computador
  private static calculateComputerUsage(reservations: Reservation[]): Array<{ computerNumber: number; usage: number; hours: number }> {
    const computerStats: { [key: number]: { count: number; totalMinutes: number } } = {};

    reservations.forEach(reservation => {
      if (reservation.computerNumber) {
        const [startHour, startMin] = reservation.startTime.split(':').map(Number);
        const [endHour, endMin] = reservation.endTime.split(':').map(Number);
        const duration = (endHour * 60 + endMin) - (startHour * 60 + startMin);

        if (!computerStats[reservation.computerNumber]) {
          computerStats[reservation.computerNumber] = { count: 0, totalMinutes: 0 };
        }

        computerStats[reservation.computerNumber].count++;
        computerStats[reservation.computerNumber].totalMinutes += duration;
      }
    });

    return Object.entries(computerStats)
      .map(([computerNumber, stats]) => ({
        computerNumber: parseInt(computerNumber),
        usage: stats.count,
        hours: Math.round(stats.totalMinutes / 60 * 10) / 10
      }))
      .sort((a, b) => b.usage - a.usage);
  }

  // Calcular atividade por usuário
  private static calculateUserActivity(reservations: Reservation[]): Array<{ userId: string; userName: string; reservations: number; hours: number }> {
    const userStats: { [key: string]: { name: string; count: number; totalMinutes: number } } = {};

    reservations.forEach(reservation => {
      const [startHour, startMin] = reservation.startTime.split(':').map(Number);
      const [endHour, endMin] = reservation.endTime.split(':').map(Number);
      const duration = (endHour * 60 + endMin) - (startHour * 60 + startMin);

      if (!userStats[reservation.userId]) {
        userStats[reservation.userId] = { 
          name: reservation.userName, 
          count: 0, 
          totalMinutes: 0 
        };
      }

      userStats[reservation.userId].count++;
      userStats[reservation.userId].totalMinutes += duration;
    });

    return Object.entries(userStats)
      .map(([userId, stats]) => ({
        userId,
        userName: stats.name,
        reservations: stats.count,
        hours: Math.round(stats.totalMinutes / 60 * 10) / 10
      }))
      .sort((a, b) => b.reservations - a.reservations)
      .slice(0, 10);
  }

  // Calcular estatísticas diárias
  private static calculateDailyStats(reservations: Reservation[]): Array<{ date: string; reservations: number; completed: number; cancelled: number }> {
    const dailyStats: { [key: string]: { total: number; completed: number; cancelled: number } } = {};

    reservations.forEach(reservation => {
      const dateKey = reservation.date.toISOString().split('T')[0];
      
      if (!dailyStats[dateKey]) {
        dailyStats[dateKey] = { total: 0, completed: 0, cancelled: 0 };
      }

      dailyStats[dateKey].total++;
      if (reservation.status === 'completed') dailyStats[dateKey].completed++;
      if (reservation.status === 'cancelled') dailyStats[dateKey].cancelled++;
    });

    return Object.entries(dailyStats)
      .map(([date, stats]) => ({
        date,
        reservations: stats.total,
        completed: stats.completed,
        cancelled: stats.cancelled
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }

  // Exportar relatório para CSV
  static exportToCSV(reportData: ReportData): string {
    const csvData = [
      // Cabeçalho
      ['MedLab Scheduler - Relatório de Uso'],
      [`Período: ${reportData.period.start.toLocaleDateString('pt-BR')} - ${reportData.period.end.toLocaleDateString('pt-BR')}`],
      [''],
      
      // Resumo
      ['RESUMO GERAL'],
      ['Total de Reservas', reportData.totalReservations.toString()],
      ['Sessões Completadas', reportData.completedSessions.toString()],
      ['Reservas Canceladas', reportData.cancelledReservations.toString()],
      ['Duração Média (min)', reportData.averageSessionDuration.toString()],
      [''],
      
      // Horários de pico
      ['HORÁRIOS DE PICO'],
      ['Horário', 'Número de Reservas'],
      ...reportData.peakHours.map(peak => [`${peak.hour}:00`, peak.count.toString()]),
      [''],
      
      // Uso por computador
      ['USO POR COMPUTADOR'],
      ['Computador', 'Reservas', 'Horas de Uso'],
      ...reportData.computerUsage.map(comp => [`PC #${comp.computerNumber}`, comp.usage.toString(), comp.hours.toString()]),
      [''],
      
      // Atividade por usuário
      ['ATIVIDADE POR USUÁRIO'],
      ['Usuário', 'Reservas', 'Horas de Uso'],
      ...reportData.userActivity.map(user => [user.userName, user.reservations.toString(), user.hours.toString()])
    ];

    return csvData.map(row => row.join(',')).join('\n');
  }

  // Gerar relatório de problemas
  static async generateIssuesReport(startDate: Date, endDate: Date) {
    try {
      const q = query(
        collection(db, 'issues'),
        where('createdAt', '>=', Timestamp.fromDate(startDate)),
        where('createdAt', '<=', Timestamp.fromDate(endDate)),
        orderBy('createdAt', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const issues = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
          resolvedAt: data.resolvedAt?.toDate() || undefined
        } as unknown as Issue;
      });

      return {
        period: { start: startDate, end: endDate },
        totalIssues: issues.length,
        openIssues: issues.filter(i => i.status === 'open').length,
        resolvedIssues: issues.filter(i => i.status === 'resolved').length,
        highPriorityIssues: issues.filter(i => i.priority === 'high' || i.priority === 'critical').length,
        averageResolutionTime: this.calculateAverageResolutionTime(issues.filter(i => i.status === 'resolved')),
        issuesByType: this.groupIssuesByType(issues),
        issuesByComputer: this.groupIssuesByComputer(issues)
      };
    } catch (error) {
      console.error('Erro ao gerar relatório de problemas:', error);
      throw new Error('Falha ao gerar relatório de problemas');
    }
  }

  private static calculateAverageResolutionTime(resolvedIssues: Issue[]): number {
    if (resolvedIssues.length === 0) return 0;

    const totalHours = resolvedIssues.reduce((total, issue) => {
      const resolvedAt = issue.resolvedAt || new Date();
      const resolutionTime = resolvedAt.getTime() - issue.createdAt.getTime();
      return total + (resolutionTime / (1000 * 60 * 60)); // Converter para horas
    }, 0);

    return Math.round(totalHours / resolvedIssues.length * 10) / 10;
  }

  private static groupIssuesByType(issues: Issue[]) {
    const typeGroups: { [key: string]: number } = {};
    issues.forEach(issue => {
      const issueType = (issue as any).type || 'hardware'; // Fallback para tipo padrão
      typeGroups[issueType] = (typeGroups[issueType] || 0) + 1;
    });
    return typeGroups;
  }

  private static groupIssuesByComputer(issues: Issue[]) {
    const computerGroups: { [key: number]: number } = {};
    issues.forEach(issue => {
      if (issue.computerNumber) {
        computerGroups[issue.computerNumber] = (computerGroups[issue.computerNumber] || 0) + 1;
      }
    });
    return computerGroups;
  }
}
