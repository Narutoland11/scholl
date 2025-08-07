import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Button,
  Chip,
  Avatar,
  Divider,
  Badge,
  Menu,
  MenuItem,
  Alert
} from '@mui/material';
import {
  Notifications,
  NotificationsActive,
  Schedule,
  Computer,
  Warning,
  CheckCircle,
  Cancel,
  MoreVert,
  Delete,
  MarkAsUnread,
  Settings,
  Clear
} from '@mui/icons-material';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'reservation' | 'system' | 'reminder' | 'warning';
  timestamp: Date;
  read: boolean;
  priority: 'low' | 'medium' | 'high';
}

const NotificationsPanel: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      title: 'Reserva Confirmada',
      message: 'Sua reserva para o PC #5 foi confirmada para hoje às 14:00',
      type: 'reservation',
      timestamp: new Date(Date.now() - 30 * 60 * 1000), // 30 min atrás
      read: false,
      priority: 'high'
    },
    {
      id: '2',
      title: 'Lembrete de Sessão',
      message: 'Sua sessão no PC #3 termina em 15 minutos',
      type: 'reminder',
      timestamp: new Date(Date.now() - 60 * 60 * 1000), // 1h atrás
      read: false,
      priority: 'medium'
    },
    {
      id: '3',
      title: 'Manutenção Programada',
      message: 'O laboratório estará fechado para manutenção no sábado das 8h às 12h',
      type: 'system',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2h atrás
      read: true,
      priority: 'medium'
    },
    {
      id: '4',
      title: 'Problema Resolvido',
      message: 'O problema reportado no PC #7 foi resolvido pela equipe técnica',
      type: 'system',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4h atrás
      read: true,
      priority: 'low'
    },
    {
      id: '5',
      title: 'Reserva Cancelada',
      message: 'Sua reserva para amanhã às 10:00 foi cancelada devido a manutenção',
      type: 'warning',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 dia atrás
      read: false,
      priority: 'high'
    }
  ]);

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedNotification, setSelectedNotification] = useState<string | null>(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'reservation': return <Schedule />;
      case 'system': return <Computer />;
      case 'reminder': return <NotificationsActive />;
      case 'warning': return <Warning />;
      default: return <Notifications />;
    }
  };

  const getNotificationColor = (type: string, priority: string) => {
    if (priority === 'high') return '#F44336';
    switch (type) {
      case 'reservation': return '#4CAF50';
      case 'system': return '#2196F3';
      case 'reminder': return '#FF9800';
      case 'warning': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'high': return 'Alta';
      case 'medium': return 'Média';
      case 'low': return 'Baixa';
      default: return 'Normal';
    }
  };

  const formatTimestamp = (timestamp: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - timestamp.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Agora';
    if (diffMins < 60) return `${diffMins}min atrás`;
    if (diffHours < 24) return `${diffHours}h atrás`;
    if (diffDays < 7) return `${diffDays}d atrás`;
    return timestamp.toLocaleDateString('pt-BR');
  };

  const handleMarkAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  const handleMarkAsUnread = (id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: false } : n)
    );
  };

  const handleDelete = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    setAnchorEl(null);
  };

  const handleMarkAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleClearAll = () => {
    setNotifications([]);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, notificationId: string) => {
    setAnchorEl(event.currentTarget);
    setSelectedNotification(notificationId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedNotification(null);
  };

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1, color: '#333' }}>
            🔔 Notificações
          </Typography>
          <Typography variant="body1" sx={{ color: '#666' }}>
            {unreadCount > 0 ? `${unreadCount} notificações não lidas` : 'Todas as notificações foram lidas'}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {unreadCount > 0 && (
            <Button
              variant="outlined"
              onClick={handleMarkAllAsRead}
              sx={{ borderRadius: '20px' }}
            >
              Marcar todas como lidas
            </Button>
          )}
          <Button
            variant="outlined"
            color="error"
            onClick={handleClearAll}
            startIcon={<Clear />}
            sx={{ borderRadius: '20px' }}
          >
            Limpar todas
          </Button>
        </Box>
      </Box>

      {/* Resumo de Notificações */}
      {unreadCount > 0 && (
        <Alert 
          severity="info" 
          sx={{ mb: 3, borderRadius: '12px' }}
          icon={<Badge badgeContent={unreadCount} color="error"><Notifications /></Badge>}
        >
          Você tem {unreadCount} notificação{unreadCount > 1 ? 'ões' : ''} não lida{unreadCount > 1 ? 's' : ''}
        </Alert>
      )}

      {/* Lista de Notificações */}
      <Card elevation={3} sx={{ borderRadius: '16px' }}>
        <CardContent sx={{ p: 0 }}>
          {notifications.length === 0 ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <Notifications sx={{ fontSize: 64, color: '#ccc', mb: 2 }} />
              <Typography variant="h6" sx={{ color: '#666', mb: 1 }}>
                Nenhuma notificação
              </Typography>
              <Typography variant="body2" sx={{ color: '#999' }}>
                Você está em dia! Não há notificações pendentes.
              </Typography>
            </Box>
          ) : (
            <List sx={{ p: 0 }}>
              {notifications.map((notification, index) => (
                <React.Fragment key={notification.id}>
                  <ListItem
                    sx={{
                      py: 2,
                      px: 3,
                      bgcolor: notification.read ? 'transparent' : '#f8f9ff',
                      '&:hover': { bgcolor: '#f5f5f5' },
                      cursor: 'pointer'
                    }}
                    onClick={() => !notification.read && handleMarkAsRead(notification.id)}
                  >
                    <ListItemIcon sx={{ minWidth: 56 }}>
                      <Avatar
                        sx={{
                          bgcolor: `${getNotificationColor(notification.type, notification.priority)}20`,
                          color: getNotificationColor(notification.type, notification.priority),
                          width: 40,
                          height: 40
                        }}
                      >
                        {getNotificationIcon(notification.type)}
                      </Avatar>
                    </ListItemIcon>
                    
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          <Typography 
                            variant="subtitle1" 
                            sx={{ 
                              fontWeight: notification.read ? 400 : 600,
                              color: notification.read ? '#666' : '#333'
                            }}
                          >
                            {notification.title}
                          </Typography>
                          {!notification.read && (
                            <Box sx={{ 
                              width: 8, 
                              height: 8, 
                              borderRadius: '50%', 
                              bgcolor: '#2196F3' 
                            }} />
                          )}
                          <Chip
                            label={getPriorityLabel(notification.priority)}
                            size="small"
                            sx={{
                              height: 20,
                              fontSize: '0.7rem',
                              bgcolor: `${getNotificationColor(notification.type, notification.priority)}20`,
                              color: getNotificationColor(notification.type, notification.priority)
                            }}
                          />
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              color: notification.read ? '#999' : '#666',
                              mb: 0.5
                            }}
                          >
                            {notification.message}
                          </Typography>
                          <Typography variant="caption" sx={{ color: '#999' }}>
                            {formatTimestamp(notification.timestamp)}
                          </Typography>
                        </Box>
                      }
                    />

                    <IconButton
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMenuOpen(e, notification.id);
                      }}
                    >
                      <MoreVert />
                    </IconButton>
                  </ListItem>
                  {index < notifications.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          )}
        </CardContent>
      </Card>

      {/* Menu de Ações */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        {selectedNotification && (
          <>
            <MenuItem onClick={() => {
              const notification = notifications.find(n => n.id === selectedNotification);
              if (notification?.read) {
                handleMarkAsUnread(selectedNotification);
              } else {
                handleMarkAsRead(selectedNotification);
              }
              handleMenuClose();
            }}>
              <MarkAsUnread sx={{ mr: 1 }} />
              {notifications.find(n => n.id === selectedNotification)?.read ? 'Marcar como não lida' : 'Marcar como lida'}
            </MenuItem>
            <MenuItem onClick={() => {
              handleDelete(selectedNotification);
            }}>
              <Delete sx={{ mr: 1 }} />
              Excluir
            </MenuItem>
          </>
        )}
      </Menu>
    </Box>
  );
};

export default NotificationsPanel;
