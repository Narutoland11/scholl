import { useState, useEffect, useCallback } from 'react';
import { ScheduleService } from '../services/scheduleService';
import { Schedule } from '../types';

export const useSchedules = () => {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Carregar todas as escalas
  const loadSchedules = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const allSchedules = await ScheduleService.getAllSchedules();
      setSchedules(allSchedules);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar escalas';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  // Criar nova escala
  const createSchedule = useCallback(async (scheduleData: Omit<Schedule, 'id'>) => {
    setError(null);
    
    try {
      const scheduleId = await ScheduleService.createSchedule(scheduleData);
      await loadSchedules(); // Recarregar lista
      return scheduleId;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao criar escala';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [loadSchedules]);

  // Atualizar escala
  const updateSchedule = useCallback(async (scheduleId: string, updateData: Partial<Schedule>) => {
    setError(null);
    
    try {
      await ScheduleService.updateSchedule(scheduleId, updateData);
      await loadSchedules(); // Recarregar lista
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao atualizar escala';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [loadSchedules]);

  // Deletar escala
  const deleteSchedule = useCallback(async (scheduleId: string) => {
    setError(null);
    
    try {
      await ScheduleService.deleteSchedule(scheduleId);
      await loadSchedules(); // Recarregar lista
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao deletar escala';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [loadSchedules]);

  // Verificar conflitos
  const checkConflict = useCallback(async (
    monitorId: string,
    date: Date,
    startTime: string,
    endTime: string,
    excludeScheduleId?: string
  ) => {
    try {
      return await ScheduleService.checkScheduleConflict(
        monitorId,
        date,
        startTime,
        endTime,
        excludeScheduleId
      );
    } catch (err) {
      console.error('Erro ao verificar conflitos:', err);
      return false;
    }
  }, []);

  // Completar escala
  const completeSchedule = useCallback(async (scheduleId: string) => {
    return updateSchedule(scheduleId, { status: 'completed' });
  }, [updateSchedule]);

  // Cancelar escala
  const cancelSchedule = useCallback(async (scheduleId: string, reason?: string) => {
    const updateData: Partial<Schedule> = { status: 'cancelled' };
    if (reason) {
      updateData.notes = reason;
    }
    return updateSchedule(scheduleId, updateData);
  }, [updateSchedule]);

  // Carregar escalas na inicialização
  useEffect(() => {
    loadSchedules();
  }, [loadSchedules]);

  return {
    schedules,
    loading,
    error,
    createSchedule,
    updateSchedule,
    deleteSchedule,
    checkConflict,
    completeSchedule,
    cancelSchedule,
    refreshSchedules: loadSchedules
  };
};

export const useTodaySchedules = () => {
  const [todaySchedules, setTodaySchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTodaySchedules = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const schedules = await ScheduleService.getTodaySchedules();
      setTodaySchedules(schedules);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar escalas de hoje';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTodaySchedules();
    
    // Atualizar a cada 5 minutos
    const interval = setInterval(loadTodaySchedules, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, [loadTodaySchedules]);

  return {
    todaySchedules,
    loading,
    error,
    refreshTodaySchedules: loadTodaySchedules
  };
};

export const useCurrentMonitor = () => {
  const [currentMonitor, setCurrentMonitor] = useState<Schedule | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCurrentMonitor = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const monitor = await ScheduleService.getCurrentMonitor();
      setCurrentMonitor(monitor);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar monitor atual';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCurrentMonitor();
    
    // Atualizar a cada minuto
    const interval = setInterval(loadCurrentMonitor, 60 * 1000);
    
    return () => clearInterval(interval);
  }, [loadCurrentMonitor]);

  return {
    currentMonitor,
    loading,
    error,
    refreshCurrentMonitor: loadCurrentMonitor
  };
};

export const useUpcomingSchedules = () => {
  const [upcomingSchedules, setUpcomingSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadUpcomingSchedules = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const schedules = await ScheduleService.getUpcomingSchedules();
      setUpcomingSchedules(schedules);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar próximas escalas';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUpcomingSchedules();
  }, [loadUpcomingSchedules]);

  return {
    upcomingSchedules,
    loading,
    error,
    refreshUpcomingSchedules: loadUpcomingSchedules
  };
};

export const useScheduleStats = () => {
  const [stats, setStats] = useState({
    total: 0,
    scheduled: 0,
    completed: 0,
    cancelled: 0,
    byShift: { morning: 0, afternoon: 0, evening: 0 },
    byMonth: {}
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const scheduleStats = await ScheduleService.getScheduleStats();
      setStats({
        total: scheduleStats.total,
        scheduled: scheduleStats.scheduled,
        completed: scheduleStats.completed,
        cancelled: scheduleStats.cancelled,
        byShift: {
          morning: (scheduleStats.byShift as any).morning || 0,
          afternoon: (scheduleStats.byShift as any).afternoon || 0,
          evening: (scheduleStats.byShift as any).evening || 0
        },
        byMonth: scheduleStats.byMonth || {}
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar estatísticas';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  return {
    stats,
    loading,
    error,
    refreshStats: loadStats
  };
};
