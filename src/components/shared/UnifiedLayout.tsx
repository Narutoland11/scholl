import React, { useState, useEffect } from 'react';
import { Box, Container } from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';
import { useLocation } from 'react-router-dom';
import UnifiedNavigation from './UnifiedNavigation';

interface UnifiedLayoutProps {
  children: React.ReactNode;
}

const UnifiedLayout: React.FC<UnifiedLayoutProps> = ({ children }) => {
  const { isAdmin } = useAuth();
  const location = useLocation();
  const [currentView, setCurrentView] = useState<'admin' | 'user'>('user');

  // Determinar a visão atual baseada na rota
  useEffect(() => {
    if (location.pathname.startsWith('/admin')) {
      setCurrentView('admin');
    } else {
      setCurrentView('user');
    }
  }, [location.pathname]);

  const handleViewChange = (view: 'admin' | 'user') => {
    setCurrentView(view);
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#F5F7FA' }}>
      {/* Navegação Unificada */}
      <UnifiedNavigation 
        currentView={currentView} 
        onViewChange={handleViewChange}
      />

      {/* Conteúdo Principal */}
      <Container 
        maxWidth={false} 
        sx={{ 
          py: 3,
          px: { xs: 2, sm: 3 },
          maxWidth: currentView === 'admin' ? '1400px' : '1200px'
        }}
      >
        {children}
      </Container>

      {/* Indicador de Visão (apenas para admins) */}
      {isAdmin && (
        <Box
          sx={{
            position: 'fixed',
            bottom: 16,
            left: 16,
            zIndex: 1000,
            backgroundColor: currentView === 'admin' ? '#F44336' : '#2196F3',
            color: '#FFFFFF',
            px: 2,
            py: 1,
            borderRadius: 2,
            fontSize: '0.75rem',
            fontWeight: 600,
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            opacity: 0.9
          }}
        >
          {currentView === 'admin' ? 'Modo Administrativo' : 'Modo Usuário'}
        </Box>
      )}
    </Box>
  );
};

export default UnifiedLayout;
