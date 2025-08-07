import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  TextField,
  InputAdornment,
  Avatar,
  Tooltip,
  Alert
} from '@mui/material';
import {
  Computer,
  Schedule,
  CheckCircle,
  Cancel,
  Pending,
  Search,
  FilterList,
  Visibility,
  Download,
  CalendarToday,
  AccessTime
} from '@mui/icons-material';
import { useReservations } from '../../hooks/useReservations';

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

const ReservationHistory: React.FC = () => {
  const { reservations, loading } = useReservations();
  const [tabValue, setTabValue] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReservation, setSelectedReservation] = useState<any>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#4CAF50';
      case 'confirmed': return '#2196F3';
      case 'pending': return '#FF9800';
      case 'cancelled': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed': return 'Concluída';
      case 'confirmed': return 'Confirmada';
      case 'pending': return 'Pendente';
      case 'cancelled': return 'Cancelada';
      default: return 'Desconhecido';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle />;
      case 'confirmed': return <Schedule />;
      case 'pending': return <Pending />;
      case 'cancelled': return <Cancel />;
      default: return <Computer />;
    }
  };

  const filteredReservations = reservations.filter(reservation => {
    const matchesSearch = reservation.purpose.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         reservation.userName.toLowerCase().includes(searchTerm.toLowerCase());
    
    switch (tabValue) {
      case 0: return matchesSearch; // Todas
      case 1: return matchesSearch && reservation.status === 'completed';
      case 2: return matchesSearch && reservation.status === 'confirmed';
      case 3: return matchesSearch && reservation.status === 'cancelled';
      default: return matchesSearch;
    }
  });

  const handleViewDetails = (reservation: any) => {
    setSelectedReservation(reservation);
    setDetailsOpen(true);
  };

  const handleExportHistory = () => {
    // Implementar exportação para CSV/PDF
    console.log('Exportando histórico...');
  };

  const reservationStats = {
    total: reservations.length,
    completed: reservations.filter(r => r.status === 'completed').length,
    confirmed: reservations.filter(r => r.status === 'confirmed').length,
    cancelled: reservations.filter(r => r.status === 'cancelled').length
  };

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 2, color: '#333' }}>
          📋 Histórico de Reservas
        </Typography>
        <Typography variant="body1" sx={{ color: '#666', mb: 3 }}>
          Visualize e gerencie todas as suas reservas de computadores
        </Typography>

        {/* Estatísticas Rápidas */}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 3 }}>
          {[
            { label: 'Total', value: reservationStats.total, color: '#2196F3' },
            { label: 'Concluídas', value: reservationStats.completed, color: '#4CAF50' },
            { label: 'Confirmadas', value: reservationStats.confirmed, color: '#FF9800' },
            { label: 'Canceladas', value: reservationStats.cancelled, color: '#F44336' }
          ].map((stat, index) => (
            <Card key={index} elevation={2} sx={{ borderRadius: '12px', minWidth: 120 }}>
              <CardContent sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="h4" sx={{ fontWeight: 700, color: stat.color }}>
                  {stat.value}
                </Typography>
                <Typography variant="body2" sx={{ color: '#666' }}>
                  {stat.label}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Box>
      </Box>

      {/* Filtros e Busca */}
      <Card elevation={3} sx={{ borderRadius: '16px', mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <TextField
              placeholder="Buscar por finalidade ou computador..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{ minWidth: 300 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                )
              }}
            />
            <Button
              startIcon={<Download />}
              onClick={handleExportHistory}
              variant="outlined"
              sx={{ borderRadius: '20px' }}
            >
              Exportar
            </Button>
          </Box>

          {/* Tabs de Filtro */}
          <Tabs 
            value={tabValue} 
            onChange={(_, newValue) => setTabValue(newValue)}
            sx={{ mb: 2 }}
          >
            <Tab label="Todas" />
            <Tab label="Concluídas" />
            <Tab label="Confirmadas" />
            <Tab label="Canceladas" />
          </Tabs>
        </CardContent>
      </Card>

      {/* Tabela de Reservas */}
      <Card elevation={3} sx={{ borderRadius: '16px' }}>
        <CardContent sx={{ p: 0 }}>
          {loading ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <Typography>Carregando histórico...</Typography>
            </Box>
          ) : filteredReservations.length === 0 ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <Computer sx={{ fontSize: 64, color: '#ccc', mb: 2 }} />
              <Typography variant="h6" sx={{ color: '#666', mb: 1 }}>
                Nenhuma reserva encontrada
              </Typography>
              <Typography variant="body2" sx={{ color: '#999' }}>
                {searchTerm ? 'Tente ajustar os filtros de busca' : 'Você ainda não fez nenhuma reserva'}
              </Typography>
            </Box>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                    <TableCell sx={{ fontWeight: 600 }}>Data</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Horário</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Computador</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Finalidade</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Ações</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredReservations.map((reservation) => (
                    <TableRow key={reservation.id} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <CalendarToday sx={{ fontSize: 16, color: '#666' }} />
                          {reservation.date.toLocaleDateString('pt-BR')}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <AccessTime sx={{ fontSize: 16, color: '#666' }} />
                          {reservation.startTime} - {reservation.endTime}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Avatar sx={{ width: 32, height: 32, bgcolor: '#0066CC' }}>
                            {reservation.computerNumber || 'N/A'}
                          </Avatar>
                          PC #{reservation.computerNumber || 'N/A'}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ maxWidth: 200 }}>
                          {reservation.purpose}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          icon={getStatusIcon(reservation.status)}
                          label={getStatusLabel(reservation.status)}
                          size="small"
                          sx={{
                            bgcolor: `${getStatusColor(reservation.status)}20`,
                            color: getStatusColor(reservation.status),
                            fontWeight: 600
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Tooltip title="Ver Detalhes">
                          <IconButton
                            size="small"
                            onClick={() => handleViewDetails(reservation)}
                          >
                            <Visibility />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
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
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Detalhes da Reserva
          </Typography>
        </DialogTitle>
        <DialogContent>
          {selectedReservation && (
            <Box sx={{ pt: 2 }}>
              <Box sx={{ display: 'flex', gap: 4, mb: 3 }}>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle2" sx={{ color: '#666', mb: 1 }}>
                    Data e Horário
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedReservation.date.toLocaleDateString('pt-BR')} às {selectedReservation.startTime} - {selectedReservation.endTime}
                  </Typography>

                  <Typography variant="subtitle2" sx={{ color: '#666', mb: 1 }}>
                    Computador
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    PC #{selectedReservation.computerNumber || 'N/A'}
                  </Typography>

                  <Typography variant="subtitle2" sx={{ color: '#666', mb: 1 }}>
                    Finalidade
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedReservation.purpose}
                  </Typography>
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle2" sx={{ color: '#666', mb: 1 }}>
                    Status
                  </Typography>
                  <Chip
                    icon={getStatusIcon(selectedReservation.status)}
                    label={getStatusLabel(selectedReservation.status)}
                    sx={{
                      bgcolor: `${getStatusColor(selectedReservation.status)}20`,
                      color: getStatusColor(selectedReservation.status),
                      fontWeight: 600,
                      mb: 2
                    }}
                  />

                  <Typography variant="subtitle2" sx={{ color: '#666', mb: 1 }}>
                    Criada em
                  </Typography>
                  <Typography variant="body1">
                    {selectedReservation.createdAt?.toLocaleDateString('pt-BR') || 'N/A'}
                  </Typography>
                </Box>
              </Box>

              {selectedReservation.status === 'cancelled' && (
                <Alert severity="warning" sx={{ borderRadius: '12px' }}>
                  Esta reserva foi cancelada
                </Alert>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsOpen(false)}>
            Fechar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ReservationHistory;
