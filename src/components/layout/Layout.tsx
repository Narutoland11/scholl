import React, { useState } from 'react';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  Badge,
  Chip
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard,
  Schedule,
  Computer,
  ReportProblem,
  People,
  Settings,
  Logout,
  LocalHospital,
  AdminPanelSettings,
  Person,
  Notifications,
  BookOnline
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

const drawerWidth = 280;

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const { currentUser, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    await logout();
    handleProfileMenuClose();
    navigate('/');
  };

  const menuItems = isAdmin ? [
    { text: 'Dashboard', icon: <Dashboard />, path: '/admin/dashboard' },
    { text: 'Escalas', icon: <Schedule />, path: '/admin/schedules' },
    { text: 'Computadores', icon: <Computer />, path: '/admin/computers' },
    { text: 'Reservas', icon: <BookOnline />, path: '/admin/reservations' },
    { text: 'Problemas', icon: <ReportProblem />, path: '/admin/issues' },
    { text: 'Usuários', icon: <People />, path: '/admin/users' },
    { text: 'Configurações', icon: <Settings />, path: '/admin/settings' },
  ] : [
    { text: 'Dashboard', icon: <Dashboard />, path: '/dashboard' },
    { text: 'Reservas', icon: <BookOnline />, path: '/reservations' },
    { text: 'Computadores', icon: <Computer />, path: '/computers' },
    { text: 'Reportar Problema', icon: <ReportProblem />, path: '/report-issue' },
  ];

  const drawer = (
    <Box sx={{ height: '100%', background: 'linear-gradient(180deg, #1A1F3A, #252B4A)' }}>
      {/* Logo Header */}
      <Box sx={{ p: 3, textAlign: 'center', borderBottom: '1px solid rgba(0, 102, 204, 0.2)' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
          <LocalHospital sx={{ fontSize: 32, color: '#0066CC', mr: 1 }} />
          <Computer sx={{ fontSize: 32, color: '#00E5FF' }} />
        </Box>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
          MedLab Scheduler
        </Typography>
        <Chip
          icon={isAdmin ? <AdminPanelSettings /> : <Person />}
          label={isAdmin ? 'Administrador' : 'Usuário'}
          size="small"
          sx={{
            background: isAdmin 
              ? 'linear-gradient(45deg, #0066CC, #00E5FF)' 
              : 'linear-gradient(45deg, #4CAF50, #00E5FF)',
            color: '#FFFFFF',
            fontWeight: 600
          }}
        />
      </Box>

      {/* Navigation Menu */}
      <List sx={{ px: 2, py: 2 }}>
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding sx={{ mb: 1 }}>
            <ListItemButton
              onClick={() => navigate(item.path)}
              selected={location.pathname === item.path}
              sx={{
                borderRadius: '12px',
                py: 1.5,
                px: 2,
                '&.Mui-selected': {
                  background: 'linear-gradient(45deg, #0066CC, #00E5FF)',
                  color: '#FFFFFF',
                  '& .MuiListItemIcon-root': {
                    color: '#FFFFFF',
                  },
                },
                '&:hover': {
                  background: 'rgba(0, 102, 204, 0.1)',
                  borderRadius: '12px',
                },
                transition: 'all 0.3s ease',
              }}
            >
              <ListItemIcon sx={{ minWidth: 40, color: '#B0BEC5' }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText 
                primary={item.text}
                primaryTypographyProps={{
                  fontWeight: location.pathname === item.path ? 600 : 400,
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      {/* Footer */}
      <Box sx={{ 
        position: 'absolute', 
        bottom: 0, 
        left: 0, 
        right: 0, 
        p: 2,
        borderTop: '1px solid rgba(0, 102, 204, 0.2)',
        background: 'rgba(10, 14, 39, 0.5)'
      }}>
        <Typography variant="body2" sx={{ textAlign: 'center', color: '#B0BEC5', fontSize: '0.75rem' }}>
          Faculdade de Medicina
        </Typography>
        <Typography variant="body2" sx={{ textAlign: 'center', color: '#B0BEC5', fontSize: '0.75rem' }}>
          Sala de Informática
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      {/* App Bar */}
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          background: 'linear-gradient(90deg, rgba(10, 14, 39, 0.95), rgba(26, 31, 58, 0.95))',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(0, 102, 204, 0.2)',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>

          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1, fontWeight: 600 }}>
            {isAdmin ? 'Painel Administrativo' : 'Portal do Usuário'}
          </Typography>

          {/* Notifications */}
          <IconButton color="inherit" sx={{ mr: 2 }}>
            <Badge badgeContent={3} color="error">
              <Notifications />
            </Badge>
          </IconButton>

          {/* User Profile */}
          <IconButton onClick={handleProfileMenuOpen} sx={{ p: 0 }}>
            <Avatar
              src={currentUser?.photoURL}
              sx={{
                width: 40,
                height: 40,
                background: 'linear-gradient(45deg, #0066CC, #00E5FF)',
                border: '2px solid rgba(255, 255, 255, 0.2)',
              }}
            >
              {currentUser?.name?.charAt(0).toUpperCase()}
            </Avatar>
          </IconButton>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleProfileMenuClose}
            PaperProps={{
              sx: {
                background: 'rgba(26, 31, 58, 0.95)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(0, 102, 204, 0.2)',
                borderRadius: '12px',
                mt: 1,
              }
            }}
          >
            <Box sx={{ px: 2, py: 1 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                {currentUser?.name}
              </Typography>
              <Typography variant="body2" sx={{ color: '#B0BEC5', fontSize: '0.75rem' }}>
                {currentUser?.email}
              </Typography>
            </Box>
            <Divider sx={{ borderColor: 'rgba(176, 190, 197, 0.1)' }} />
            <MenuItem onClick={handleLogout} sx={{ py: 1.5 }}>
              <ListItemIcon sx={{ minWidth: 36 }}>
                <Logout fontSize="small" sx={{ color: '#F44336' }} />
              </ListItemIcon>
              <Typography sx={{ color: '#F44336' }}>Sair</Typography>
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      {/* Navigation Drawer */}
      <Box
        component="nav"
        sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #0A0E27 0%, #1A1F3A 50%, #252B4A 100%)',
          position: 'relative',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: `
              radial-gradient(circle at 20% 20%, rgba(0, 102, 204, 0.05) 0%, transparent 50%),
              radial-gradient(circle at 80% 80%, rgba(0, 229, 255, 0.05) 0%, transparent 50%)
            `,
            pointerEvents: 'none',
          }
        }}
      >
        <Toolbar />
        <Box sx={{ position: 'relative', zIndex: 1 }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
};

export default Layout;
