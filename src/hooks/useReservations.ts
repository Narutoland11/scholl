import { useState, useEffect, useCallback } from 'react';
import { ReservationService } from '../services/reservationService';
import { Reservation } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { User as FirebaseUser } from 'firebase/auth';

export const useReservations = () => {
  const { currentUser } = useAuth();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Carregar reservas do usuário
  const loadUserReservations = useCallback(async () => {
    if (!currentUser) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const userReservations = await ReservationService.getUserReservations((currentUser as any).uid);
      setReservations(userReservations);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar reservas');
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  // Criar nova reserva
  const createReservation = useCallback(async (reservationData: Omit<Reservation, 'id' | 'createdAt' | 'userId' | 'userName'>) => {
    if (!currentUser) throw new Error('Usuário não autenticado');
    
    setLoading(true);
    setError(null);
    
    try {
      const reservationId = await ReservationService.createReservation({
        ...reservationData,
        userId: (currentUser as any).uid,
        userName: (currentUser as any).displayName || (currentUser as any).email || 'Usuário'
      });
      
      // Recarregar reservas após criar
      await loadUserReservations();
      
      return reservationId;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao criar reserva';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [currentUser, loadUserReservations]);

  // Cancelar reserva
  const cancelReservation = useCallback(async (reservationId: string) => {
    setLoading(true);
    setError(null);
    
    try {
      await ReservationService.cancelReservation(reservationId);
      // Recarregar reservas após cancelar
      await loadUserReservations();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao cancelar reserva';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [loadUserReservations]);

  // Verificar disponibilidade
  const checkAvailability = useCallback(async (
    computerNumber: number,
    date: Date,
    startTime: string,
    endTime: string
  ) => {
    try {
      return await ReservationService.checkComputerAvailability(
        computerNumber,
        date,
        startTime,
        endTime
      );
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao verificar disponibilidade';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, []);

  // Carregar reservas na inicialização
  useEffect(() => {
    loadUserReservations();
  }, [loadUserReservations]);

  return {
    reservations,
    loading,
    error,
    createReservation,
    cancelReservation,
    checkAvailability,
    refreshReservations: loadUserReservations,
    loadReservations: loadUserReservations
  };
};

export const useUserStats = () => {
  const { currentUser } = useAuth();
  const [stats, setStats] = useState({
    totalReservations: 0,
    completedSessions: 0,
    cancelledReservations: 0,
    averageSessionTime: 0
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    if (!currentUser) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const userStats = await ReservationService.getUserStats((currentUser as any).uid);
      setStats(userStats);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar estatísticas');
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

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

export const useActiveReservation = () => {
  const { currentUser } = useAuth();
  const [activeReservation, setActiveReservation] = useState<Reservation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadActiveReservation = useCallback(async () => {
    if (!currentUser) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const activeReservations = await ReservationService.getActiveReservations();
      const userActiveReservation = activeReservations.find(r => r.userId === (currentUser as any).uid);
      setActiveReservation(userActiveReservation || null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar reserva ativa');
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    loadActiveReservation();
    
    // Atualizar a cada minuto para verificar mudanças de status
    const interval = setInterval(loadActiveReservation, 60000);
    
    return () => clearInterval(interval);
  }, [loadActiveReservation]);

  return {
    activeReservation,
    loading,
    error,
    refreshActiveReservation: loadActiveReservation
  };
};
