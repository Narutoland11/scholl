import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
  Avatar,
  Tooltip
} from '@mui/material';
import {
  EventNote,
  Visibility,
  Edit,
  Delete,
  CheckCircle,
  Cancel,
  Schedule,
  Person,
  Computer,
  Refresh,
  FilterList
} from '@mui/icons-material';
import { useReservations } from '../../hooks/useReservations';
import { ReservationService } from '../../services/reservationService';
import { Reservation } from '../../types';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => (
  <div hidden={value !== index}>
    {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
  </div>
);

const ReservationsManagement: React.FC = () => {
  const { reservations, loading, loadReservations } = useReservations();
  const [tabValue, setTabValue] = useState(0);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const getStatusColor = (status: Reservation['status']) => {
    switch (status) {
      case 'confirmed': return '#4CAF50';
      case 'completed': return '#2196F3';
      case 'cancelled': return '#F44336';
      case 'pending': return '#FF9800';
      default: return '#9E9E9E';
    }
  };

  const getStatusLabel = (status: Reservation['status']) => {
    switch (status) {
      case 'confirmed': return 'Confirmada';
      case 'completed': return 'Concluída';
      case 'cancelled': return 'Cancelada';
      case 'pending': return 'Pendente';
      default: return 'Desconhecida';
    }
  };

  const filterReservations = (reservations: Reservation[], filter: string) => {
    switch (filter) {
      case 'today':
        return reservations.filter(r => {
          const today = new Date();
          const reservationDate = r.date;
          return reservationDate.toDateString() === today.toDateString();
        });
      case 'confirmed':
        return reservations.filter(r => r.status === 'confirmed');
      case 'pending':
        return reservations.filter(r => r.status === 'pending');
      case 'completed':
        return reservations.filter(r => r.status === 'completed');
      default:
        return reservations;
    }
  };

  const handleViewDetails = (reservation: Reservation) => {
    setSelectedReservation(reservation);
    setDetailsOpen(true);
  };

  const handleCancelReservation = async (reservationId: string) => {
    try {
      await ReservationService.cancelReservation(reservationId);
      loadReservations();
    } catch (error) {
      console.error('Erro ao cancelar reserva:', error);
    }
  };

  const handleCompleteReservation = async (reservationId: string) => {
    try {
      // Implementar lógica para completar reserva
      console.log('Completando reserva:', reservationId);
      loadReservations();
    } catch (error) {
      console.error('Erro ao completar reserva:', error);
    }
  };

  const getTabReservations = (tabIndex: number) => {
    switch (tabIndex) {
      case 0: return filterReservations(reservations, 'today');
      case 1: return filterReservations(reservations, 'confirmed');
      case 2: return filterReservations(reservations, 'pending');
      case 3: return filterReservations(reservations, 'completed');
      default: return reservations;
    }
  };

  const renderReservationsTable = (reservationsList: Reservation[]) => (
    <TableContainer component={Paper} elevation={0}>
      <Table>
        <TableHead>
          <TableRow sx={{ bgcolor: '#f5f5f5' }}>
            <TableCell><strong>Usuário</strong></TableCell>
            <TableCell><strong>Computador</strong></TableCell>
            <TableCell><strong>Horário</strong></TableCell>
            <TableCell><strong>Duração</strong></TableCell>
            <TableCell><strong>Finalidade</strong></TableCell>
            <TableCell><strong>Status</strong></TableCell>
            <TableCell><strong>Ações</strong></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {reservationsList.map((reservation) => (
            <TableRow key={reservation.id} hover>
              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ width: 32, height: 32, bgcolor: '#0066CC' }}>
                    {reservation.userName.charAt(0).toUpperCase()}
                  </Avatar>
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {reservation.userName}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#666' }}>
                      {reservation.userId}
                    </Typography>
                  </Box>
                </Box>
              </TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Computer sx={{ color: '#0066CC', fontSize: 20 }} />
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    #{reservation.computerNumber}
                  </Typography>
                </Box>
              </TableCell>
              <TableCell>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {reservation.date.toLocaleDateString('pt-BR')}
                </Typography>
                <Typography variant="caption" sx={{ color: '#666' }}>
                  {reservation.startTime}
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="body2">
                  {reservation.endTime}
                </Typography>
              </TableCell>
              <TableCell>
                <Typography 
                  variant="body2" 
                  sx={{ 
                    maxWidth: 200, 
                    overflow: 'hidden', 
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {reservation.purpose || 'Não especificada'}
                </Typography>
              </TableCell>
              <TableCell>
                <Chip
                  label={getStatusLabel(reservation.status)}
                  sx={{
                    bgcolor: `${getStatusColor(reservation.status)}20`,
                    color: getStatusColor(reservation.status),
                    border: `1px solid ${getStatusColor(reservation.status)}40`,
                    fontSize: '0.75rem'
                  }}
                />
              </TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Tooltip title="Ver Detalhes">
                    <IconButton
                      size="small"
                      onClick={() => handleViewDetails(reservation)}
                      sx={{ color: '#1976d2' }}
                    >
                      <Visibility />
                    </IconButton>
                  </Tooltip>
                  {reservation.status === 'confirmed' && (
                    <Tooltip title="Completar">
                      <IconButton
                        size="small"
                        onClick={() => handleCompleteReservation(reservation.id)}
                        sx={{ color: '#4caf50' }}
                      >
                        <CheckCircle />
                      </IconButton>
                    </Tooltip>
                  )}
                  {(reservation.status === 'pending' || reservation.status === 'confirmed') && (
                    <Tooltip title="Cancelar">
                      <IconButton
                        size="small"
                        onClick={() => handleCancelReservation(reservation.id)}
                        sx={{ color: '#f44336' }}
                      >
                        <Cancel />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
              </TableCell>
            </TableRow>
          ))}
          {reservationsList.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="body2" sx={{ color: '#666' }}>
                  Nenhuma reserva encontrada
                </Typography>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            Gerenciamento de Reservas
          </Typography>
          <Typography variant="body1" sx={{ color: '#666' }}>
            Monitore e gerencie todas as reservas do laboratório
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Refresh />}
          onClick={loadReservations}
        >
          Atualizar
        </Button>
      </Box>

      {/* Estatísticas */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        {[
          { 
            label: 'Total Hoje', 
            value: filterReservations(reservations, 'today').length, 
            color: '#2196F3' 
          },
          { 
            label: 'Confirmadas', 
            value: reservations.filter(r => r.status === 'confirmed').length, 
            color: '#4CAF50' 
          },
          { 
            label: 'Pendentes', 
            value: reservations.filter(r => r.status === 'pending').length, 
            color: '#FF9800' 
          },
          { 
            label: 'Concluídas', 
            value: reservations.filter(r => r.status === 'completed').length, 
            color: '#9C27B0' 
          }
        ].map((stat) => (
          <Card key={stat.label} sx={{ flex: '1 1 200px', minWidth: '200px' }}>
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h4" sx={{ fontWeight: 700, color: stat.color, mb: 1 }}>
                {stat.value}
              </Typography>
              <Typography variant="body2" sx={{ color: '#666' }}>
                {stat.label}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* Tabs para Filtros */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
            <Tab label="Hoje" icon={<Schedule />} iconPosition="start" />
            <Tab label="Confirmadas" icon={<CheckCircle />} iconPosition="start" />
            <Tab label="Pendentes" icon={<EventNote />} iconPosition="start" />
            <Tab label="Concluídas" icon={<CheckCircle />} iconPosition="start" />
          </Tabs>
        </Box>

        <CardContent sx={{ p: 0 }}>
          <TabPanel value={tabValue} index={0}>
            {renderReservationsTable(getTabReservations(0))}
          </TabPanel>
          <TabPanel value={tabValue} index={1}>
            {renderReservationsTable(getTabReservations(1))}
          </TabPanel>
          <TabPanel value={tabValue} index={2}>
            {renderReservationsTable(getTabReservations(2))}
          </TabPanel>
          <TabPanel value={tabValue} index={3}>
            {renderReservationsTable(getTabReservations(3))}
          </TabPanel>
        </CardContent>
      </Card>

      {/* Dialog de Detalhes */}
      <Dialog 
        open={detailsOpen} 
        onClose={() => setDetailsOpen(false)} 
        maxWidth="md" 
        fullWidth
      >
        <DialogTitle>
          Detalhes da Reserva
        </DialogTitle>
        <DialogContent>
          {selectedReservation && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 2 }}>
              <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                <Box sx={{ flex: '1 1 300px' }}>
                  <Typography variant="h6" sx={{ mb: 2, color: '#0066CC' }}>
                    Informações do Usuário
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Typography><strong>Nome:</strong> {selectedReservation.userName}</Typography>
                    <Typography><strong>ID:</strong> {selectedReservation.userId}</Typography>
                  </Box>
                </Box>
                <Box sx={{ flex: '1 1 300px' }}>
                  <Typography variant="h6" sx={{ mb: 2, color: '#0066CC' }}>
                    Detalhes da Reserva
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Typography><strong>Computador:</strong> #{selectedReservation.computerNumber}</Typography>
                    <Typography><strong>Data:</strong> {selectedReservation.date.toLocaleDateString('pt-BR')}</Typography>
                    <Typography><strong>Horário Início:</strong> {selectedReservation.startTime}</Typography>
                    <Typography><strong>Horário Fim:</strong> {selectedReservation.endTime}</Typography>
                    <Typography><strong>Status:</strong> 
                      <Chip
                        label={getStatusLabel(selectedReservation.status)}
                        size="small"
                        sx={{
                          ml: 1,
                          bgcolor: `${getStatusColor(selectedReservation.status)}20`,
                          color: getStatusColor(selectedReservation.status)
                        }}
                      />
                    </Typography>
                  </Box>
                </Box>
              </Box>
              <Box>
                <Typography variant="h6" sx={{ mb: 2, color: '#0066CC' }}>
                  Finalidade
                </Typography>
                <Typography sx={{ p: 2, bgcolor: '#f5f5f5', borderRadius: 1 }}>
                  {selectedReservation.purpose || 'Não especificada'}
                </Typography>
              </Box>
              <Box>
                <Typography variant="h6" sx={{ mb: 2, color: '#0066CC' }}>
                  Histórico
                </Typography>
                <Typography variant="body2" sx={{ color: '#666' }}>
                  <strong>Criada em:</strong> {selectedReservation.createdAt.toLocaleString('pt-BR')}
                </Typography>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsOpen(false)}>Fechar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ReservationsManagement;
