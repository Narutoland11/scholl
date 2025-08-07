import React, { useState, useEffect } from 'react';
import QuickReservation from './QuickReservation';
import { useReservations, useUserStats, useActiveReservation } from '../../hooks/useReservations';
import { useComputerStats } from '../../hooks/useComputers';
import { useAuth } from '../../contexts/AuthContext';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Avatar,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Paper,
  IconButton,
  Badge,
  Fab
} from '@mui/material';
import {
  Computer,
  BookOnline,
  Schedule,
  Person,
  AccessTime,
  CheckCircle,
  Warning,
  Add,
  Notifications,
  CalendarToday,
  LocationOn,
  Timer,
  EventAvailable,
  AccountCircle
} from '@mui/icons-material';

interface UserSession {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  currentReservation?: {
    computerNumber: number;
    startTime: string;
    endTime: string;
    remainingTime: string;
  };
  upcomingReservations: Array<{
    id: string;
    computerNumber: number;
    date: string;
    startTime: string;
    endTime: string;
    purpose: string;
  }>;
  stats: {
    totalReservations: number;
    completedSessions: number;
    averageSessionTime: string;
  };
}

const UserInterface: React.FC = () => {
  const { currentUser } = useAuth();
  const [reservationDialogOpen, setReservationDialogOpen] = useState(false);
  const { reservations, loading: reservationsLoading, error: reservationsError } = useReservations();
  const { stats, loading: statsLoading } = useUserStats();
  const { activeReservation, loading: activeLoading } = useActiveReservation();
  const { stats: computerStats } = useComputerStats();
  
  // Calcular próximas reservas
  const upcomingReservations = reservations
    .filter(r => r.status === 'confirmed' || r.status === 'pending')
    .filter(r => r.date >= new Date())
    .slice(0, 3)
    .map(r => ({
      id: r.id,
      computerNumber: r.computerNumber || 0,
      date: r.date.toLocaleDateString('pt-BR') === new Date().toLocaleDateString('pt-BR') ? 'Hoje' :
            r.date.toLocaleDateString('pt-BR') === new Date(Date.now() + 86400000).toLocaleDateString('pt-BR') ? 'Amanhã' :
            r.date.toLocaleDateString('pt-BR', { weekday: 'long' }),
      startTime: r.startTime,
      endTime: r.endTime,
      purpose: r.purpose
    }));

  // Calcular tempo restante da sessão ativa
  const calculateRemainingTime = (endTime: string) => {
    const now = new Date();
    const [hours, minutes] = endTime.split(':').map(Number);
    const endDateTime = new Date();
    endDateTime.setHours(hours, minutes, 0, 0);
    
    const diffMs = endDateTime.getTime() - now.getTime();
    const diffMins = Math.max(0, Math.floor(diffMs / (1000 * 60)));
    
    const remainingHours = Math.floor(diffMins / 60);
    const remainingMinutes = diffMins % 60;
    
    if (remainingHours > 0) {
      return `${remainingHours}h ${remainingMinutes}min`;
    }
    return `${remainingMinutes}min`;
  };

  // Formatear tempo médio de sessão
  const formatAverageTime = (minutes: number) => {
    if (minutes === 0) return '0min';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}min`;
    }
    return `${mins}min`;
  };

  const [userSession] = useState<UserSession>({
    id: (currentUser as any)?.uid || '1',
    name: (currentUser as any)?.displayName || (currentUser as any)?.email || 'Usuário',
    email: currentUser?.email || 'usuario@email.com',
    avatar: currentUser?.photoURL,
    currentReservation: activeReservation ? {
      computerNumber: activeReservation.computerNumber || 0,
      startTime: activeReservation.startTime,
      endTime: activeReservation.endTime,
      remainingTime: calculateRemainingTime(activeReservation.endTime)
    } : undefined,
    upcomingReservations,
    stats: {
      totalReservations: stats.totalReservations,
      completedSessions: stats.completedSessions,
      averageSessionTime: formatAverageTime(stats.averageSessionTime)
    }
  });

  const [availableSlots] = useState([
    { time: '08:00 - 10:00', computers: Math.max(1, computerStats.available - 2), status: computerStats.available > 5 ? 'available' : 'limited' },
    { time: '10:00 - 12:00', computers: Math.max(1, computerStats.available - 3), status: computerStats.available > 3 ? 'available' : 'limited' },
    { time: '12:00 - 14:00', computers: computerStats.available, status: 'available' },
    { time: '14:00 - 16:00', computers: Math.max(1, computerStats.available - 1), status: computerStats.available > 2 ? 'available' : 'limited' },
    { time: '16:00 - 18:00', computers: Math.max(1, computerStats.available - 2), status: computerStats.available > 4 ? 'available' : 'limited' }
  ]);

  const [doctorsOnDuty] = useState([
    { name: 'Dr. Alok', shift: 'Tarde', time: '12:00 - 17:00', status: 'available' },
    { name: 'Dr. Finório', shift: 'Manhã', time: '08:00 - 12:00', status: 'busy' },
    { name: 'Dr. Marven', shift: 'Noite', time: '18:00 - 22:00', status: 'available' }
  ]);

  const getSlotColor = (status: string) => {
    switch (status) {
      case 'available': return '#4CAF50';
      case 'limited': return '#FF9800';
      case 'full': return '#F44336';
      default: return '#B0BEC5';
    }
  };

  const getDoctorStatusColor = (status: string) => {
    switch (status) {
      case 'available': return '#4CAF50';
      case 'busy': return '#FF9800';
      case 'offline': return '#F44336';
      default: return '#B0BEC5';
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', p: 3 }}>
      {/* Header com perfil do usuário */}
      <Paper elevation={3} sx={{ borderRadius: '20px', mb: 3, overflow: 'hidden' }}>
        <Box sx={{ 
          background: 'linear-gradient(45deg, #0066CC, #00E5FF)', 
          color: 'white', 
          p: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ width: 60, height: 60, bgcolor: 'rgba(255,255,255,0.2)' }}>
              <AccountCircle sx={{ fontSize: 40 }} />
            </Avatar>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
                Bem-vindo, {userSession.name}!
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                {userSession.email}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ textAlign: 'right' }}>
            <IconButton sx={{ color: 'white' }}>
              <Badge badgeContent={3} color="error">
                <Notifications />
              </Badge>
            </IconButton>
          </Box>
        </Box>
      </Paper>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Sessão Atual */}
        {userSession.currentReservation && (
          <Box sx={{ width: '100%' }}>
            <Card elevation={3} sx={{ borderRadius: '16px', background: 'linear-gradient(45deg, #4CAF50, #66BB6A)' }}>
              <CardContent sx={{ color: 'white', p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                      🖥️ Sessão Ativa - Computador #{userSession.currentReservation.computerNumber}
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 2, opacity: 0.9 }}>
                      {userSession.currentReservation.startTime} - {userSession.currentReservation.endTime}
                    </Typography>
                    <Chip 
                      icon={<Timer />}
                      label={`Tempo restante: ${userSession.currentReservation.remainingTime}`}
                      sx={{ 
                        bgcolor: 'rgba(255,255,255,0.2)', 
                        color: 'white',
                        fontWeight: 600
                      }}
                    />
                  </Box>
                  <Button
                    variant="contained"
                    sx={{ 
                      bgcolor: 'rgba(255,255,255,0.2)', 
                      color: 'white',
                      '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' }
                    }}
                  >
                    Finalizar Sessão
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Box>
        )}

        {/* Estatísticas do Usuário */}
        <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
          <Box sx={{ flex: '1 1 300px', minWidth: '300px' }}>
          <Card elevation={3} sx={{ borderRadius: '16px', height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, color: '#333' }}>
                📊 Suas Estatísticas
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ textAlign: 'center', p: 2, bgcolor: '#f8f9fa', borderRadius: '12px' }}>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: '#0066CC' }}>
                    {userSession.stats.totalReservations}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#666' }}>
                    Total de Reservas
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'center', p: 2, bgcolor: '#f8f9fa', borderRadius: '12px' }}>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: '#4CAF50' }}>
                    {userSession.stats.completedSessions}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#666' }}>
                    Sessões Concluídas
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'center', p: 2, bgcolor: '#f8f9fa', borderRadius: '12px' }}>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: '#FF9800' }}>
                    {userSession.stats.averageSessionTime}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#666' }}>
                    Tempo Médio
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
          </Box>

          {/* Próximas Reservas */}
          <Box sx={{ flex: '1 1 300px', minWidth: '300px' }}>
          <Card elevation={3} sx={{ borderRadius: '16px', height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, color: '#333' }}>
                📅 Próximas Reservas
              </Typography>
              <List sx={{ p: 0 }}>
                {userSession.upcomingReservations.map((reservation, index) => (
                  <React.Fragment key={reservation.id}>
                    <ListItem sx={{ px: 0, py: 1 }}>
                      <ListItemIcon>
                        <Computer sx={{ color: '#0066CC' }} />
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              PC #{reservation.computerNumber}
                            </Typography>
                            <Chip 
                              label={reservation.date}
                              size="small"
                              sx={{ bgcolor: '#e3f2fd', color: '#0066CC', fontSize: '0.7rem' }}
                            />
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Typography variant="body2" sx={{ color: '#666', fontSize: '0.8rem' }}>
                              {reservation.startTime} - {reservation.endTime}
                            </Typography>
                            <Typography variant="body2" sx={{ color: '#999', fontSize: '0.75rem' }}>
                              {reservation.purpose}
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                    {index < userSession.upcomingReservations.length - 1 && (
                      <Divider sx={{ my: 1 }} />
                    )}
                  </React.Fragment>
                ))}
              </List>
            </CardContent>
          </Card>
          </Box>

          {/* Médicos de Plantão */}
          <Box sx={{ flex: '1 1 300px', minWidth: '300px' }}>
          <Card elevation={3} sx={{ borderRadius: '16px', height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, color: '#333' }}>
                👨‍⚕️ Médicos de Plantão
              </Typography>
              <List sx={{ p: 0 }}>
                {doctorsOnDuty.map((doctor, index) => (
                  <React.Fragment key={doctor.name}>
                    <ListItem sx={{ px: 0, py: 1 }}>
                      <ListItemIcon>
                        <Avatar sx={{ width: 32, height: 32, bgcolor: getDoctorStatusColor(doctor.status) }}>
                          <Person sx={{ fontSize: 18 }} />
                        </Avatar>
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>
                              {doctor.name}
                            </span>
                            <Chip 
                              label={doctor.status === 'available' ? 'Disponível' : 'Ocupado'}
                              size="small"
                              sx={{ 
                                bgcolor: `${getDoctorStatusColor(doctor.status)}20`, 
                                color: getDoctorStatusColor(doctor.status), 
                                fontSize: '0.7rem' 
                              }}
                            />
                          </Box>
                        }
                        secondary={
                          <span style={{ color: '#666', fontSize: '0.8rem' }}>
                            {doctor.shift} • {doctor.time}
                          </span>
                        }
                      />
                    </ListItem>
                    {index < doctorsOnDuty.length - 1 && (
                      <Divider sx={{ my: 1 }} />
                    )}
                  </React.Fragment>
                ))}
              </List>
            </CardContent>
          </Card>
          </Box>
        </Box>

        {/* Horários Disponíveis Hoje */}
        <Box sx={{ width: '100%' }}>
          <Card elevation={3} sx={{ borderRadius: '16px' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, color: '#333' }}>
                ⏰ Horários Disponíveis Hoje
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                {availableSlots.map((slot, index) => (
                  <Box key={index} sx={{ flex: '1 1 200px', minWidth: '200px' }}>
                    <Paper 
                      elevation={2}
                      sx={{ 
                        p: 2, 
                        textAlign: 'center', 
                        borderRadius: '12px',
                        border: `2px solid ${getSlotColor(slot.status)}20`,
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: 'translateY(-2px)',
                          boxShadow: 3
                        }
                      }}
                      onClick={() => setReservationDialogOpen(true)}
                    >
                      <Typography variant="h6" sx={{ fontWeight: 600, color: '#333', mb: 1 }}>
                        {slot.time}
                      </Typography>
                      <Chip 
                        label={`${slot.computers} PCs`}
                        sx={{ 
                          bgcolor: `${getSlotColor(slot.status)}20`, 
                          color: getSlotColor(slot.status),
                          fontWeight: 600,
                          mb: 1
                        }}
                      />
                      <Typography variant="body2" sx={{ color: '#666', fontSize: '0.8rem' }}>
                        {slot.status === 'available' ? 'Disponível' : 
                         slot.status === 'limited' ? 'Limitado' : 'Lotado'}
                      </Typography>
                    </Paper>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>

      {/* Botão Flutuante para Nova Reserva */}
      <Fab 
        color="primary" 
        onClick={() => setReservationDialogOpen(true)}
        sx={{ 
          position: 'fixed', 
          bottom: 24, 
          right: 24,
          background: 'linear-gradient(45deg, #0066CC, #00E5FF)',
          '&:hover': {
            background: 'linear-gradient(45deg, #0052A3, #00B8D4)',
          }
        }}
      >
        <Add />
      </Fab>

      {/* Dialog de Reserva Rápida */}
      <QuickReservation 
        open={reservationDialogOpen} 
        onClose={() => setReservationDialogOpen(false)} 
      />
    </Box>
  );
};

export default UserInterface;
