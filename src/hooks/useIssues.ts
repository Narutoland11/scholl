import { useState, useEffect, useCallback } from 'react';
import { IssueService } from '../services/issueService';
import { Issue } from '../types';
import { useAuth } from '../contexts/AuthContext';

export const useIssues = () => {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Carregar todos os issues
  const loadIssues = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const allIssues = await IssueService.getAllIssues();
      setIssues(allIssues);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar problemas';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  // Criar novo issue
  const createIssue = useCallback(async (issueData: Omit<Issue, 'id' | 'createdAt'>) => {
    setError(null);
    
    try {
      const issueId = await IssueService.createIssue(issueData);
      await loadIssues(); // Recarregar lista
      return issueId;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao criar problema';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [loadIssues]);

  // Atualizar issue
  const updateIssue = useCallback(async (issueId: string, updateData: Partial<Issue>) => {
    setError(null);
    
    try {
      await IssueService.updateIssue(issueId, updateData);
      await loadIssues(); // Recarregar lista
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao atualizar problema';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [loadIssues]);

  // Deletar issue
  const deleteIssue = useCallback(async (issueId: string) => {
    setError(null);
    
    try {
      await IssueService.deleteIssue(issueId);
      await loadIssues(); // Recarregar lista
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao deletar problema';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [loadIssues]);

  // Atribuir issue
  const assignIssue = useCallback(async (issueId: string, assignedTo: string) => {
    return updateIssue(issueId, { assignedTo, status: 'in-progress' });
  }, [updateIssue]);

  // Resolver issue
  const resolveIssue = useCallback(async (issueId: string, resolution?: string) => {
    const updateData: Partial<Issue> = {
      status: 'resolved',
      resolvedAt: new Date()
    };
    
    if (resolution) {
      (updateData as any).resolution = resolution;
    }
    
    return updateIssue(issueId, updateData);
  }, [updateIssue]);

  // Carregar issues na inicialização
  useEffect(() => {
    loadIssues();
  }, [loadIssues]);

  return {
    issues,
    loading,
    error,
    createIssue,
    updateIssue,
    deleteIssue,
    assignIssue,
    resolveIssue,
    refreshIssues: loadIssues
  };
};

export const useUserIssues = () => {
  const { currentUser } = useAuth();
  const [userIssues, setUserIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Carregar issues do usuário
  const loadUserIssues = useCallback(async () => {
    if (!currentUser) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const issues = await IssueService.getIssuesByUser((currentUser as any).uid);
      setUserIssues(issues);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar seus problemas';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  // Criar issue do usuário
  const createUserIssue = useCallback(async (issueData: Omit<Issue, 'id' | 'createdAt' | 'reportedBy' | 'reporterName'>) => {
    if (!currentUser) throw new Error('Usuário não autenticado');
    
    const fullIssueData = {
      ...issueData,
      reportedBy: (currentUser as any).uid,
      reporterName: currentUser.name
    };
    
    setError(null);
    
    try {
      const issueId = await IssueService.createIssue(fullIssueData);
      await loadUserIssues(); // Recarregar lista
      return issueId;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao reportar problema';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [currentUser, loadUserIssues]);

  // Carregar issues na inicialização
  useEffect(() => {
    loadUserIssues();
  }, [loadUserIssues]);

  return {
    userIssues,
    loading,
    error,
    createUserIssue,
    refreshUserIssues: loadUserIssues
  };
};

export const useIssueStats = () => {
  const [stats, setStats] = useState({
    total: 0,
    open: 0,
    inProgress: 0,
    resolved: 0,
    closed: 0,
    byPriority: { low: 0, medium: 0, high: 0, critical: 0 }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const issueStats = await IssueService.getIssueStats();
      setStats({
        total: issueStats.total,
        open: issueStats.open,
        inProgress: issueStats.inProgress,
        resolved: issueStats.resolved,
        closed: issueStats.closed,
        byPriority: {
          low: (issueStats.byPriority as any).low || 0,
          medium: (issueStats.byPriority as any).medium || 0,
          high: (issueStats.byPriority as any).high || 0,
          critical: (issueStats.byPriority as any).critical || 0
        }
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
