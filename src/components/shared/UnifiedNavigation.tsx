import React, { useState } from 'react';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  Button,
  Menu,
  MenuItem,
  Avatar,
  IconButton,
  Chip,
  Divider,
  ListItemIcon,
  ListItemText,
  Alert,
  Snackbar,
  CircularProgress
} from '@mui/material';
import {
  AdminPanelSettings,
  Person,
  Dashboard,
  ExitToApp,
  Settings,
  Notifications,
  AccountCircle,
  SwapHoriz
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

interface UnifiedNavigationProps {
  currentView: 'admin' | 'user';
  onViewChange: (view: 'admin' | 'user') => void;
}

const UnifiedNavigation: React.FC<UnifiedNavigationProps> = ({ currentView, onViewChange }) => {
  const { currentUser, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleViewSwitch = (view: 'admin' | 'user') => {
    onViewChange(view);
    if (view === 'admin') {
      navigate('/admin/dashboard');
    } else {
      navigate('/dashboard');
    }
    handleMenuClose();
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    }
    handleMenuClose();
  };

  const getViewInfo = () => {
    if (currentView === 'admin') {
      return {
        title: 'Painel Administrativo',
        icon: <AdminPanelSettings />,
        color: '#F44336',
        description: 'Gerenciamento do Sistema'
      };
    } else {
      return {
        title: 'Painel do Usuário',
        icon: <Person />,
        color: '#2196F3',
        description: 'Interface do Usuário'
      };
    }
  };

  const viewInfo = getViewInfo();

  return (
    <AppBar 
      position="sticky" 
      sx={{ 
        background: `linear-gradient(135deg, ${viewInfo.color} 0%, ${viewInfo.color}CC 100%)`,
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        {/* Logo e Título */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {viewInfo.icon}
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              MedLab Scheduler
            </Typography>
          </Box>
          
          <Chip
            label={viewInfo.description}
            size="small"
            sx={{
              backgroundColor: 'rgba(255,255,255,0.2)',
              color: '#FFFFFF',
              fontWeight: 600
            }}
          />
        </Box>

        {/* Navegação Central */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {currentView === 'admin' ? (
            <>
              <Button
                color="inherit"
                startIcon={<Dashboard />}
                onClick={() => navigate('/admin/dashboard')}
                sx={{ 
                  backgroundColor: location.pathname === '/admin/dashboard' ? 'rgba(255,255,255,0.2)' : 'transparent',
                  '&:hover': { backgroundColor: 'rgba(255,255,255,0.1)' }
                }}
              >
                Dashboard
              </Button>
              <Button
                color="inherit"
                startIcon={<Person />}
                onClick={() => navigate('/admin/users')}
                sx={{ 
                  backgroundColor: location.pathname === '/admin/users' ? 'rgba(255,255,255,0.2)' : 'transparent',
                  '&:hover': { backgroundColor: 'rgba(255,255,255,0.1)' }
                }}
              >
                Usuários
              </Button>
              <Button
                color="inherit"
                onClick={() => navigate('/admin/reservations')}
                sx={{ 
                  backgroundColor: location.pathname === '/admin/reservations' ? 'rgba(255,255,255,0.2)' : 'transparent',
                  '&:hover': { backgroundColor: 'rgba(255,255,255,0.1)' }
                }}
              >
                Reservas
              </Button>
            </>
          ) : (
            <>
              <Button
                color="inherit"
                startIcon={<Dashboard />}
                onClick={() => navigate('/dashboard')}
                sx={{ 
                  backgroundColor: location.pathname === '/dashboard' ? 'rgba(255,255,255,0.2)' : 'transparent',
                  '&:hover': { backgroundColor: 'rgba(255,255,255,0.1)' }
                }}
              >
                Dashboard
              </Button>
              <Button
                color="inherit"
                onClick={() => navigate('/reservations')}
                sx={{ 
                  backgroundColor: location.pathname === '/reservations' ? 'rgba(255,255,255,0.2)' : 'transparent',
                  '&:hover': { backgroundColor: 'rgba(255,255,255,0.1)' }
                }}
              >
                Minhas Reservas
              </Button>
            </>
          )}
        </Box>

        {/* Menu do Usuário */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton color="inherit">
            <Notifications />
          </IconButton>
          
          <IconButton onClick={handleMenuOpen} color="inherit">
            <Avatar 
              sx={{ 
                width: 32, 
                height: 32, 
                backgroundColor: 'rgba(255,255,255,0.2)',
                fontSize: '0.875rem'
              }}
            >
              {currentUser?.name?.charAt(0) || 'U'}
            </Avatar>
          </IconButton>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            PaperProps={{
              sx: { 
                mt: 1, 
                minWidth: 250,
                boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
              }
            }}
          >
            {/* Informações do Usuário */}
            <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid #E0E0E0' }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                {currentUser?.name}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                {currentUser?.email}
              </Typography>
              <Chip
                label={currentUser?.role === 'admin' ? 'Administrador' : 
                      currentUser?.role === 'monitor' ? 'Monitor' : 'Usuário'}
                size="small"
                sx={{ 
                  mt: 0.5,
                  backgroundColor: currentUser?.role === 'admin' ? '#F44336' : 
                                  currentUser?.role === 'monitor' ? '#FF9800' : '#4CAF50',
                  color: '#FFFFFF',
                  fontSize: '0.75rem'
                }}
              />
            </Box>

            {/* Troca de Visão (apenas para admins) */}
            {isAdmin && [
              <MenuItem key="admin-view" onClick={() => handleViewSwitch('admin')} disabled={currentView === 'admin'}>
                <ListItemIcon>
                  <AdminPanelSettings fontSize="small" />
                </ListItemIcon>
                <ListItemText>Visão Administrativa</ListItemText>
                {currentView === 'admin' && <Chip label="Atual" size="small" />}
              </MenuItem>,
              
              <MenuItem key="user-view" onClick={() => handleViewSwitch('user')} disabled={currentView === 'user'}>
                <ListItemIcon>
                  <Person fontSize="small" />
                </ListItemIcon>
                <ListItemText>Visão do Usuário</ListItemText>
                {currentView === 'user' && <Chip label="Atual" size="small" />}
              </MenuItem>,
              
              <Divider key="divider-admin" />
            ]}

            {/* Opções do Menu */}
            <MenuItem onClick={() => navigate('/profile')}>
              <ListItemIcon>
                <AccountCircle fontSize="small" />
              </ListItemIcon>
              <ListItemText>Meu Perfil</ListItemText>
            </MenuItem>
            
            <MenuItem onClick={() => navigate('/settings')}>
              <ListItemIcon>
                <Settings fontSize="small" />
              </ListItemIcon>
              <ListItemText>Configurações</ListItemText>
            </MenuItem>
            
            <Divider />
            
            <MenuItem onClick={handleLogout}>
              <ListItemIcon>
                <ExitToApp fontSize="small" />
              </ListItemIcon>
              <ListItemText>Sair</ListItemText>
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default UnifiedNavigation;
