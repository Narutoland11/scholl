import React, { useState } from 'react';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Badge,
  Menu,
  MenuItem
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard,
  Schedule,
  Computer,
  BookOnline,
  ReportProblem,
  People,
  Settings,
  Assessment,
  Logout,
  Notifications,
  AccountCircle
} from '@mui/icons-material';

// Importar todos os componentes administrativos
import AdminDashboard from './AdminDashboard';
import SchedulesManagement from './SchedulesManagement';
import ComputersManagement from './ComputersManagement';
import ReservationsManagement from './ReservationsManagement';
import ProblemsManagement from './ProblemsManagement';
import UsersManagement from './UsersManagement';
import ConfigurationsManagement from './ConfigurationsManagement';
import ReportsManagement from './ReportsManagement';

const drawerWidth = 280;

interface MenuItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  component: React.ReactNode;
}

const AdminLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState('dashboard');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const menuItems: MenuItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <Dashboard />,
      component: <AdminDashboard />
    },
    {
      id: 'schedules',
      label: 'Escalas',
      icon: <Schedule />,
      component: <SchedulesManagement />
    },
    {
      id: 'computers',
      label: 'Computadores',
      icon: <Computer />,
      component: <ComputersManagement />
    },
    {
      id: 'reservations',
      label: 'Reservas',
      icon: <BookOnline />,
      component: <ReservationsManagement />
    },
    {
      id: 'problems',
      label: 'Problemas',
      icon: <ReportProblem />,
      component: <ProblemsManagement />
    },
    {
      id: 'users',
      label: 'Usuários',
      icon: <People />,
      component: <UsersManagement />
    },
    {
      id: 'reports',
      label: 'Relatórios',
      icon: <Assessment />,
      component: <ReportsManagement />
    },
    {
      id: 'settings',
      label: 'Configurações',
      icon: <Settings />,
      component: <ConfigurationsManagement />
    }
  ];

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleMenuItemClick = (itemId: string) => {
    setSelectedItem(itemId);
    setMobileOpen(false); // Fechar drawer no mobile
  };

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const getCurrentComponent = () => {
    const currentItem = menuItems.find(item => item.id === selectedItem);
    return currentItem?.component || <AdminDashboard />;
  };

  const getCurrentTitle = () => {
    const currentItem = menuItems.find(item => item.id === selectedItem);
    return currentItem?.label || 'Dashboard';
  };

  const drawer = (
    <Box>
      {/* Logo/Header */}
      <Box sx={{ p: 3, textAlign: 'center', background: 'linear-gradient(135deg, #0066CC, #00E5FF)' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
          <Computer sx={{ color: '#FFFFFF', fontSize: 32, mr: 1 }} />
          <BookOnline sx={{ color: '#FFFFFF', fontSize: 24 }} />
        </Box>
        <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 700 }}>
          MedLab Scheduler
        </Typography>
        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', mt: 0.5 }}>
          Administrador
        </Typography>
      </Box>

      <Divider />

      {/* Menu Items */}
      <List sx={{ pt: 2 }}>
        {menuItems.map((item) => (
          <ListItem key={item.id} disablePadding sx={{ mb: 0.5, px: 2 }}>
            <ListItemButton
              selected={selectedItem === item.id}
              onClick={() => handleMenuItemClick(item.id)}
              sx={{
                borderRadius: 2,
                '&.Mui-selected': {
                  background: 'linear-gradient(135deg, #0066CC20, #00E5FF20)',
                  borderLeft: '4px solid #0066CC',
                  '& .MuiListItemIcon-root': {
                    color: '#0066CC'
                  },
                  '& .MuiListItemText-primary': {
                    color: '#0066CC',
                    fontWeight: 600
                  }
                },
                '&:hover': {
                  background: 'rgba(0, 102, 204, 0.08)',
                  '& .MuiListItemIcon-root': {
                    color: '#0066CC'
                  }
                }
              }}
            >
              <ListItemIcon sx={{ color: selectedItem === item.id ? '#0066CC' : '#666' }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText 
                primary={item.label}
                primaryTypographyProps={{
                  fontSize: '0.9rem',
                  fontWeight: selectedItem === item.id ? 600 : 400
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      <Divider sx={{ mt: 2 }} />

      {/* User Info */}
      <Box sx={{ p: 2, mt: 'auto' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', p: 2, bgcolor: '#f5f5f5', borderRadius: 2 }}>
          <Avatar sx={{ bgcolor: '#0066CC', width: 40, height: 40, mr: 2 }}>
            A
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              Administrador
            </Typography>
            <Typography variant="caption" sx={{ color: '#666' }}>
              admin@sistema.com
            </Typography>
          </Box>
        </Box>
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
          background: 'linear-gradient(135deg, #0066CC, #00E5FF)',
          boxShadow: '0 4px 20px rgba(0, 102, 204, 0.3)'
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
            Painel Administrativo - {getCurrentTitle()}
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton color="inherit">
              <Badge badgeContent={3} color="error">
                <Notifications />
              </Badge>
            </IconButton>
            
            <IconButton
              color="inherit"
              onClick={handleProfileMenuOpen}
            >
              <AccountCircle />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Profile Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleProfileMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <MenuItem onClick={handleProfileMenuClose}>
          <AccountCircle sx={{ mr: 2 }} />
          Perfil
        </MenuItem>
        <MenuItem onClick={handleProfileMenuClose}>
          <Settings sx={{ mr: 2 }} />
          Configurações
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleProfileMenuClose}>
          <Logout sx={{ mr: 2 }} />
          Sair
        </MenuItem>
      </Menu>

      {/* Navigation Drawer */}
      <Box
        component="nav"
        sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
      >
        {/* Mobile drawer */}
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true, // Better open performance on mobile.
          }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>
        
        {/* Desktop drawer */}
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': { 
              boxSizing: 'border-box', 
              width: drawerWidth,
              borderRight: '1px solid rgba(0, 102, 204, 0.1)'
            },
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
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          minHeight: '100vh',
          bgcolor: '#f8f9fa'
        }}
      >
        <Toolbar />
        {getCurrentComponent()}
      </Box>
    </Box>
  );
};

export default AdminLayout;
