import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Button,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Avatar,
  LinearProgress,
  Divider,
  IconButton
} from '@mui/material';
import {
  Computer,
  BookOnline,
  Schedule,
  ReportProblem,
  CheckCircle,
  Error,
  Warning,
  AccessTime,
  Person,
  Refresh,
  Add
} from '@mui/icons-material';
import { Computer as ComputerType, Reservation } from '../../types';

const UserDashboard: React.FC = () => {
  const [availableComputers] = useState<ComputerType[]>([
    { id: '1', number: 1, status: 'available', specifications: { cpu: 'Intel i5', ram: '8GB', os: 'Windows 11', software: ['Office', 'SPSS', 'R'] } },
    { id: '2', number: 3, status: 'available', specifications: { cpu: 'Intel i7', ram: '16GB', os: 'Windows 11', software: ['Office', 'SPSS', 'Python'] } },
    { id: '5', number: 7, status: 'available', specifications: { cpu: 'Intel i5', ram: '8GB', os: 'Windows 11', software: ['Office', 'ImageJ'] } },
  ]);

  const [myReservations] = useState<Reservation[]>([
    {
      id: '1',
      userId: 'user1',
      userName: 'João Silva',
      computerNumber: 15,
      date: new Date(),
      startTime: '14:00',
      endTime: '16:00',
      purpose: 'Análise estatística SPSS',
      status: 'confirmed',
      createdAt: new Date()
    },
    {
      id: '2',
      userId: 'user1',
      userName: 'João Silva',
      date: new Date(Date.now() + 86400000),
      startTime: '09:00',
      endTime: '11:00',
      purpose: 'Pesquisa bibliográfica',
      status: 'pending',
      createdAt: new Date()
    }
  ]);

  const [labStats] = useState({
    totalComputers: 30,
    availableComputers: 22,
    occupiedComputers: 6,
    maintenanceComputers: 2
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return '#4CAF50';
      case 'occupied': return '#FF9800';
      case 'maintenance': return '#F44336';
      case 'reserved': return '#0066CC';
      default: return '#B0BEC5';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'available': return <CheckCircle />;
      case 'occupied': return <Person />;
      case 'maintenance': return <Warning />;
      case 'reserved': return <Schedule />;
      default: return <Computer />;
    }
  };

  const getReservationStatusChip = (status: string) => {
    const config = {
      confirmed: { color: '#4CAF50', label: 'Confirmada' },
      pending: { color: '#FF9800', label: 'Pendente' },
      cancelled: { color: '#F44336', label: 'Cancelada' },
      completed: { color: '#0066CC', label: 'Concluída' }
    };
    
    const { color, label } = config[status as keyof typeof config] || config.pending;
    
    return (
      <Chip
        label={label}
        size="small"
        sx={{
          background: `${color}20`,
          color: color,
          border: `1px solid ${color}40`,
          fontSize: '0.75rem'
        }}
      />
    );
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            Portal do Usuário
          </Typography>
          <Typography variant="body1" sx={{ color: '#B0BEC5' }}>
            Gerencie suas reservas e acesse os recursos da sala
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          sx={{
            background: 'linear-gradient(45deg, #0066CC, #00E5FF)',
            borderRadius: '12px',
            px: 3,
            py: 1.5
          }}
        >
          Nova Reserva
        </Button>
      </Box>

      {/* Quick Stats */}
      <Box sx={{ display: 'flex', gap: 3, mb: 4, flexWrap: 'wrap' }}>
        <Box sx={{ flex: '1 1 200px', minWidth: '200px' }}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 3 }}>
              <Computer sx={{ fontSize: 48, color: '#4CAF50', mb: 2 }} />
              <Typography variant="h4" sx={{ fontWeight: 700, color: '#4CAF50', mb: 1 }}>
                {labStats.availableComputers}
              </Typography>
              <Typography variant="body2" sx={{ color: '#B0BEC5' }}>
                Computadores Disponíveis
              </Typography>
            </CardContent>
          </Card>
        </Box>
        <Box sx={{ flex: '1 1 200px', minWidth: '200px' }}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 3 }}>
              <BookOnline sx={{ fontSize: 48, color: '#0066CC', mb: 2 }} />
              <Typography variant="h4" sx={{ fontWeight: 700, color: '#0066CC', mb: 1 }}>
                {myReservations.length}
              </Typography>
              <Typography variant="body2" sx={{ color: '#B0BEC5' }}>
                Minhas Reservas
              </Typography>
            </CardContent>
          </Card>
        </Box>
        <Box sx={{ flex: '1 1 200px', minWidth: '200px' }}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 3 }}>
              <Person sx={{ fontSize: 48, color: '#FF9800', mb: 2 }} />
              <Typography variant="h4" sx={{ fontWeight: 700, color: '#FF9800', mb: 1 }}>
                {labStats.occupiedComputers}
              </Typography>
              <Typography variant="body2" sx={{ color: '#B0BEC5' }}>
                Em Uso
              </Typography>
            </CardContent>
          </Card>
        </Box>
        <Box sx={{ flex: '1 1 200px', minWidth: '200px' }}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 3 }}>
              <Warning sx={{ fontSize: 48, color: '#F44336', mb: 2 }} />
              <Typography variant="h4" sx={{ fontWeight: 700, color: '#F44336', mb: 1 }}>
                {labStats.maintenanceComputers}
              </Typography>
              <Typography variant="body2" sx={{ color: '#B0BEC5' }}>
                Manutenção
              </Typography>
            </CardContent>
          </Card>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', gap: 3, mb: 4, flexWrap: 'wrap' }}>
        {/* Available Computers */}
        <Box sx={{ flex: '1 1 400px', minWidth: '400px' }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'between', mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Computer sx={{ color: '#4CAF50', mr: 2 }} />
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Computadores Disponíveis
                  </Typography>
                </Box>
                <IconButton size="small" sx={{ color: '#B0BEC5' }}>
                  <Refresh />
                </IconButton>
              </Box>
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" sx={{ color: '#B0BEC5', mb: 1 }}>
                  Ocupação da sala
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={((labStats.totalComputers - labStats.availableComputers) / labStats.totalComputers) * 100}
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    '& .MuiLinearProgress-bar': {
                      borderRadius: 4,
                      background: 'linear-gradient(45deg, #FF9800, #F44336)'
                    }
                  }}
                />
                <Typography variant="body2" sx={{ color: '#B0BEC5', mt: 1, fontSize: '0.75rem' }}>
                  {Math.round(((labStats.totalComputers - labStats.availableComputers) / labStats.totalComputers) * 100)}% ocupado
                </Typography>
              </Box>

              <List sx={{ p: 0 }}>
                {availableComputers.slice(0, 4).map((computer, index) => (
                  <React.Fragment key={computer.id}>
                    <ListItem sx={{ px: 0, py: 1.5 }}>
                      <ListItemIcon sx={{ minWidth: 40 }}>
                        <Avatar
                          sx={{
                            width: 32,
                            height: 32,
                            background: `${getStatusColor(computer.status)}20`,
                            color: getStatusColor(computer.status),
                            fontSize: '0.75rem'
                          }}
                        >
                          {computer.number}
                        </Avatar>
                      </ListItemIcon>
                      <ListItemText
                        primary={`Computador ${computer.number}`}
                        secondary={
                          <Box>
                            <Typography variant="body2" sx={{ color: '#B0BEC5', fontSize: '0.75rem' }}>
                              {computer.specifications.cpu} • {computer.specifications.ram}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5, flexWrap: 'wrap' }}>
                              {computer.specifications.software.slice(0, 2).map((software) => (
                                <Chip
                                  key={software}
                                  label={software}
                                  size="small"
                                  sx={{
                                    height: 16,
                                    fontSize: '0.6rem',
                                    background: 'rgba(0, 102, 204, 0.1)',
                                    color: '#0066CC'
                                  }}
                                />
                              ))}
                            </Box>
                          </Box>
                        }
                      />
                      <Button
                        size="small"
                        variant="outlined"
                        sx={{
                          borderColor: '#4CAF50',
                          color: '#4CAF50',
                          fontSize: '0.75rem',
                          minWidth: 'auto',
                          px: 2
                        }}
                      >
                        Reservar
                      </Button>
                    </ListItem>
                    {index < availableComputers.length - 1 && (
                      <Divider sx={{ borderColor: 'rgba(176, 190, 197, 0.1)' }} />
                    )}
                  </React.Fragment>
                ))}
              </List>
            </CardContent>
          </Card>
        </Box>

        {/* My Reservations */}
        <Box sx={{ flex: '1 1 400px', minWidth: '400px' }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <BookOnline sx={{ color: '#0066CC', mr: 2 }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Minhas Reservas
                </Typography>
              </Box>
              <List sx={{ p: 0 }}>
                {myReservations.map((reservation, index) => (
                  <React.Fragment key={reservation.id}>
                    <ListItem sx={{ px: 0, py: 2 }}>
                      <ListItemIcon sx={{ minWidth: 40 }}>
                        <Avatar
                          sx={{
                            width: 32,
                            height: 32,
                            background: reservation.computerNumber 
                              ? 'linear-gradient(45deg, #0066CC, #00E5FF)'
                              : 'rgba(255, 152, 0, 0.2)',
                            fontSize: '0.75rem',
                            color: '#FFFFFF'
                          }}
                        >
                          {reservation.computerNumber || '?'}
                        </Avatar>
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                            <Typography variant="body1" sx={{ fontWeight: 500, fontSize: '0.875rem' }}>
                              {reservation.computerNumber ? `PC ${reservation.computerNumber}` : 'Aguardando'}
                            </Typography>
                            {getReservationStatusChip(reservation.status)}
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                              <AccessTime sx={{ fontSize: 14, color: '#B0BEC5' }} />
                              <Typography variant="body2" sx={{ color: '#B0BEC5', fontSize: '0.75rem' }}>
                                {reservation.startTime} - {reservation.endTime}
                              </Typography>
                            </Box>
                            <Typography variant="body2" sx={{ color: '#B0BEC5', fontSize: '0.75rem' }}>
                              {reservation.purpose}
                            </Typography>
                          </Box>
                        }
                      />
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        {reservation.status === 'confirmed' && (
                          <Button
                            size="small"
                            variant="outlined"
                            color="error"
                            sx={{ fontSize: '0.7rem', minWidth: 'auto', px: 1.5 }}
                          >
                            Cancelar
                          </Button>
                        )}
                      </Box>
                    </ListItem>
                    {index < myReservations.length - 1 && (
                      <Divider sx={{ borderColor: 'rgba(176, 190, 197, 0.1)' }} />
                    )}
                  </React.Fragment>
                ))}
              </List>
            </CardContent>
          </Card>
        </Box>
      </Box>

      {/* Quick Actions */}
      <Box sx={{ width: '100%' }}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                Ações Rápidas
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Box sx={{ flex: '1 1 200px', minWidth: '200px' }}>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<BookOnline />}
                    sx={{
                      py: 2,
                      borderColor: '#0066CC',
                      color: '#0066CC',
                      '&:hover': {
                        borderColor: '#00E5FF',
                        color: '#00E5FF',
                        background: 'rgba(0, 229, 255, 0.1)'
                      }
                    }}
                  >
                    Nova Reserva
                  </Button>
                </Box>
                <Box sx={{ flex: '1 1 200px', minWidth: '200px' }}>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<Computer />}
                    sx={{
                      py: 2,
                      borderColor: '#4CAF50',
                      color: '#4CAF50',
                      '&:hover': {
                        borderColor: '#66BB6A',
                        color: '#66BB6A',
                        background: 'rgba(76, 175, 80, 0.1)'
                      }
                    }}
                  >
                    Ver Computadores
                  </Button>
                </Box>
                <Box sx={{ flex: '1 1 200px', minWidth: '200px' }}>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<ReportProblem />}
                    sx={{
                      py: 2,
                      borderColor: '#FF9800',
                      color: '#FF9800',
                      '&:hover': {
                        borderColor: '#FFB74D',
                        color: '#FFB74D',
                        background: 'rgba(255, 152, 0, 0.1)'
                      }
                    }}
                  >
                    Reportar Problema
                  </Button>
                </Box>
                <Box sx={{ flex: '1 1 200px', minWidth: '200px' }}>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<Schedule />}
                    sx={{
                      py: 2,
                      borderColor: '#9C27B0',
                      color: '#9C27B0',
                      '&:hover': {
                        borderColor: '#BA68C8',
                        color: '#BA68C8',
                        background: 'rgba(156, 39, 176, 0.1)'
                      }
                    }}
                  >
                    Horários
                  </Button>
                </Box>
              </Box>
            </CardContent>
          </Card>
      </Box>
    </Box>
  );
};

export default UserDashboard;
