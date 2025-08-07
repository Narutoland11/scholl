import { useState, useEffect, useCallback } from 'react';
import { ComputerService } from '../services/computerService';
import { Computer } from '../types';

export const useComputers = () => {
  const [computers, setComputers] = useState<Computer[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Carregar todos os computadores
  const loadComputers = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const allComputers = await ComputerService.getAllComputers();
      setComputers(allComputers);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar computadores');
    } finally {
      setLoading(false);
    }
  }, []);

  // Carregar computadores disponíveis
  const loadAvailableComputers = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const availableComputers = await ComputerService.getAvailableComputers();
      setComputers(availableComputers);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar computadores disponíveis');
    } finally {
      setLoading(false);
    }
  }, []);

  // Ocupar computador
  const occupyComputer = useCallback(async (computerNumber: number, userId: string) => {
    setLoading(true);
    setError(null);
    
    try {
      await ComputerService.occupyComputer(computerNumber, userId);
      await loadComputers();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao ocupar computador';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [loadComputers]);

  // Liberar computador
  const releaseComputer = useCallback(async (computerNumber: number) => {
    setLoading(true);
    setError(null);
    
    try {
      await ComputerService.releaseComputer(computerNumber);
      await loadComputers();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao liberar computador';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [loadComputers]);

  useEffect(() => {
    loadComputers();
  }, [loadComputers]);

  return {
    computers,
    loading,
    error,
    loadComputers,
    loadAvailableComputers,
    occupyComputer,
    releaseComputer
  };
};

export const useComputerStats = () => {
  const [stats, setStats] = useState({
    total: 0,
    available: 0,
    occupied: 0,
    maintenance: 0,
    reserved: 0
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const computerStats = await ComputerService.getComputerStats();
      setStats(computerStats);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar estatísticas');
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
