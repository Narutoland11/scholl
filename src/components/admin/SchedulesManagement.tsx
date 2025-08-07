import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Grid,
  Alert,
  CircularProgress,
  Avatar,
  Tooltip,
  Tabs,
  Tab,
  Fab,
  Snackbar
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Schedule as ScheduleIcon,
  Person,
  AccessTime,
  CheckCircle,
  Cancel,
  Refresh,
  LocalHospital,
  CalendarToday
} from '@mui/icons-material';
import { Schedule as ScheduleType } from '../../types';
import { useSchedules, useScheduleStats } from '../../hooks/useSchedules';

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

const SchedulesManagement: React.FC = () => {
  const { schedules, loading, error, createSchedule, updateSchedule, deleteSchedule, checkConflict } = useSchedules();
  const { stats } = useScheduleStats();

  const [tabValue, setTabValue] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<ScheduleType | null>(null);
  const [saving, setSaving] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [formData, setFormData] = useState({
    monitorName: '',
    shift: '' as 'morning' | 'afternoon' | 'evening' | '',
    startTime: '',
    endTime: '',
    date: '',
    notes: '',
    specialty: ''
  });

  const showSnackbar = (message: string) => {
    setSnackbarMessage(message);
    setSnackbarOpen(true);
  };

  const shifts = ['Manhã', 'Tarde', 'Noite'];
  const specialties = [
    'Cardiologia',
    'Neurologia',
    'Clínica Geral',
    'Pediatria',
    'Ginecologia',
    'Ortopedia',
    'Dermatologia',
    'Oftalmologia'
  ];

  // Funções auxiliares para conversão de valores
  const getShiftLabel = (shift: string) => {
    switch (shift) {
      case 'morning': return 'Manhã';
      case 'afternoon': return 'Tarde';
      case 'evening': return 'Noite';
      default: return shift;
    }
  };

  const getShiftValue = (label: string): 'morning' | 'afternoon' | 'evening' => {
    switch (label) {
      case 'Manhã': return 'morning';
      case 'Tarde': return 'afternoon';
      case 'Noite': return 'evening';
      default: return 'morning';
    }
  };

  const getShiftColor = (shift: string) => {
    switch (shift) {
      case 'morning':
      case 'Manhã': return '#4CAF50';
      case 'afternoon':
      case 'Tarde': return '#FF9800';
      case 'evening':
      case 'Noite': return '#3F51B5';
      default: return '#9E9E9E';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return '#4CAF50';
      case 'completed': return '#2196F3';
      case 'cancelled': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'scheduled': return 'Agendado';
      case 'completed': return 'Concluído';
      case 'cancelled': return 'Cancelado';
      default: return 'Desconhecido';
    }
  };

  const filterSchedulesByDate = (schedules: ScheduleType[], filter: string) => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    switch (filter) {
      case 'today':
        return schedules.filter(s => 
          s.date.toDateString() === today.toDateString()
        );
      case 'tomorrow':
        return schedules.filter(s => 
          s.date.toDateString() === tomorrow.toDateString()
        );
      case 'week':
        return schedules.filter(s => 
          s.date >= today && s.date <= nextWeek
        );
      default:
        return schedules;
    }
  };

  const handleOpenDialog = (schedule?: ScheduleType) => {
    if (schedule) {
      setEditingSchedule(schedule);
      setFormData({
        monitorName: schedule.monitorName,
        shift: schedule.shift,
        startTime: schedule.startTime,
        endTime: schedule.endTime,
        date: schedule.date.toISOString().split('T')[0],
        notes: schedule.notes || '',
        specialty: schedule.specialty || ''
      });
    } else {
      setEditingSchedule(null);
      setFormData({
        monitorName: '',
        shift: '' as 'morning' | 'afternoon' | 'evening' | '',
        startTime: '',
        endTime: '',
        date: new Date().toISOString().split('T')[0],
        notes: '',
        specialty: ''
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingSchedule(null);
  };

  const handleSave = async () => {
    if (!formData.monitorName || !formData.shift || !formData.startTime || !formData.endTime || !formData.date) {
      showSnackbar('Todos os campos obrigatórios devem ser preenchidos');
      return;
    }

    try {
      setSaving(true);
      
      const scheduleData = {
        monitorId: editingSchedule?.monitorId || `monitor-${Date.now()}`,
        monitorName: formData.monitorName,
        shift: formData.shift,
        startTime: formData.startTime,
        endTime: formData.endTime,
        date: new Date(formData.date),
        notes: formData.notes,
        specialty: formData.specialty,
        status: 'scheduled' as const,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Verificar conflitos antes de salvar
      const hasConflict = await checkConflict(
        scheduleData.monitorId,
        scheduleData.date,
        scheduleData.startTime,
        scheduleData.endTime,
        editingSchedule?.id
      );
      if (hasConflict && !editingSchedule) {
        showSnackbar('Conflito de horário detectado! Já existe uma escala para este horário.');
        return;
      }

      if (editingSchedule) {
        const updatedSchedule = {
          ...editingSchedule,
          ...scheduleData,
          updatedAt: new Date()
        };
        await updateSchedule(editingSchedule.id, updatedSchedule);
        showSnackbar('Escala atualizada com sucesso!');
      } else {
        await createSchedule(scheduleData);
        showSnackbar('Escala criada com sucesso!');
      }

      handleCloseDialog();
    } catch (error) {
      console.error('Erro ao salvar escala:', error);
      showSnackbar('Erro ao salvar escala. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (scheduleId: string) => {
    if (!window.confirm('Tem certeza que deseja excluir esta escala? Esta ação não pode ser desfeita.')) {
      return;
    }

    try {
      await deleteSchedule(scheduleId);
      showSnackbar('Escala excluída com sucesso!');
    } catch (error) {
      console.error('Erro ao excluir escala:', error);
      showSnackbar('Erro ao excluir escala');
    }
  };

  const handleStatusChange = async (scheduleId: string, newStatus: 'scheduled' | 'completed' | 'cancelled') => {
    try {
      const schedule = schedules.find(s => s.id === scheduleId);
      if (!schedule) return;

      const updatedSchedule = {
        ...schedule,
        status: newStatus,
        updatedAt: new Date()
      };
      
      await updateSchedule(scheduleId, updatedSchedule);
      showSnackbar(`Status alterado para ${getStatusLabel(newStatus)}`);
    } catch (error) {
      console.error('Erro ao alterar status:', error);
      showSnackbar('Erro ao alterar status');
    }
  };

  const getTabSchedules = (tabIndex: number) => {
    switch (tabIndex) {
      case 0: return filterSchedulesByDate(schedules, 'today');
      case 1: return filterSchedulesByDate(schedules, 'tomorrow');
      case 2: return filterSchedulesByDate(schedules, 'week');
      default: return schedules;
    }
  };

  const renderSchedulesTable = (schedulesList: ScheduleType[]) => (
    <TableContainer component={Paper} elevation={0}>
      <Table>
        <TableHead>
          <TableRow sx={{ bgcolor: '#f5f5f5' }}>
            <TableCell><strong>Médico</strong></TableCell>
            <TableCell><strong>Especialidade</strong></TableCell>
            <TableCell><strong>Turno</strong></TableCell>
            <TableCell><strong>Horário</strong></TableCell>
            <TableCell><strong>Data</strong></TableCell>
            <TableCell><strong>Status</strong></TableCell>
            <TableCell><strong>Ações</strong></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {schedulesList.map((schedule) => (
            <TableRow key={schedule.id} hover>
              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ width: 32, height: 32, bgcolor: '#0066CC' }}>
                    <LocalHospital sx={{ fontSize: 18 }} />
                  </Avatar>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {schedule.monitorName}
                  </Typography>
                </Box>
              </TableCell>
              <TableCell>
                <Chip
                  label={schedule.notes || 'Sem observações'}
                  size="small"
                  sx={{ 
                    bgcolor: '#e3f2fd', 
                    color: '#1976d2',
                    fontWeight: 600
                  }}
                />
              </TableCell>
              <TableCell>
                <Chip
                  label={getShiftLabel(schedule.shift)}
                  size="small"
                  sx={{
                    bgcolor: `${getShiftColor(schedule.shift)}20`,
                    color: getShiftColor(schedule.shift),
                    border: `1px solid ${getShiftColor(schedule.shift)}40`,
                    fontSize: '0.75rem',
                    fontWeight: 600
                  }}
                />
              </TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <AccessTime sx={{ color: '#666', fontSize: 16 }} />
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {schedule.startTime} - {schedule.endTime}
                  </Typography>
                </Box>
              </TableCell>
              <TableCell>
                <Typography variant="body2">
                  {schedule.date.toLocaleDateString('pt-BR')}
                </Typography>
              </TableCell>
              <TableCell>
                <Chip
                  label={getStatusLabel(schedule.status)}
                  sx={{
                    bgcolor: `${getStatusColor(schedule.status)}20`,
                    color: getStatusColor(schedule.status),
                    border: `1px solid ${getStatusColor(schedule.status)}40`,
                    fontSize: '0.75rem'
                  }}
                />
              </TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Tooltip title="Editar">
                    <IconButton
                      size="small"
                      onClick={() => handleOpenDialog(schedule)}
                      sx={{ color: '#1976d2' }}
                    >
                      <Edit />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Excluir">
                    <IconButton
                      size="small"
                      onClick={() => handleDelete(schedule.id)}
                      sx={{ color: '#f44336' }}
                    >
                      <Delete />
                    </IconButton>
                  </Tooltip>
                </Box>
              </TableCell>
            </TableRow>
          ))}
          {schedulesList.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="body2" sx={{ color: '#666' }}>
                  Nenhuma escala encontrada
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
            Gerenciamento de Escalas
          </Typography>
          <Typography variant="body1" sx={{ color: '#666' }}>
            Gerencie os horários e escalas dos médicos monitores
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Refresh />}
          onClick={() => window.location.reload()}
        >
          Atualizar
        </Button>
      </Box>

      {/* Estatísticas */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        {[
          { 
            label: 'Escalas Hoje', 
            value: filterSchedulesByDate(schedules, 'today').length, 
            color: '#4CAF50' 
          },
          { 
            label: 'Médicos Ativos', 
            value: new Set(schedules.filter(s => s.status === 'scheduled').map(s => s.monitorName)).size, 
            color: '#2196F3' 
          },
          { 
            label: 'Turnos Manhã', 
            value: schedules.filter(s => s.shift === 'morning' && s.status === 'scheduled').length, 
            color: '#4CAF50' 
          },
          { 
            label: 'Turnos Tarde', 
            value: schedules.filter(s => s.shift === 'afternoon' && s.status === 'scheduled').length, 
            color: '#FF9800' 
          },
          { 
            label: 'Turnos Noite', 
            value: schedules.filter(s => s.shift === 'evening' && s.status === 'scheduled').length, 
            color: '#3F51B5' 
          }
        ].map((stat) => (
          <Card key={stat.label} sx={{ flex: '1 1 180px', minWidth: '180px' }}>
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
          <Tabs value={tabValue} onChange={(_: React.SyntheticEvent, newValue: number) => setTabValue(newValue)}>
            <Tab label="Hoje" icon={<CalendarToday />} iconPosition="start" />
            <Tab label="Amanhã" icon={<ScheduleIcon />} iconPosition="start" />
            <Tab label="Esta Semana" icon={<AccessTime />} iconPosition="start" />
          </Tabs>
        </Box>

        <CardContent sx={{ p: 0 }}>
          <TabPanel value={tabValue} index={0}>
            {renderSchedulesTable(getTabSchedules(0))}
          </TabPanel>
          <TabPanel value={tabValue} index={1}>
            {renderSchedulesTable(getTabSchedules(1))}
          </TabPanel>
          <TabPanel value={tabValue} index={2}>
            {renderSchedulesTable(getTabSchedules(2))}
          </TabPanel>
        </CardContent>
      </Card>

      {/* Botão Flutuante para Adicionar */}
      <Fab
        color="primary"
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          background: 'linear-gradient(45deg, #0066CC, #00E5FF)'
        }}
        onClick={() => handleOpenDialog()}
      >
        <Add />
      </Fab>

      {/* Dialog para Adicionar/Editar Escala */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingSchedule ? 'Editar Escala' : 'Nova Escala'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
            <TextField
              label="Nome do Médico"
              value={formData.monitorName}
              onChange={(e) => setFormData({ ...formData, monitorName: e.target.value })}
              fullWidth
              placeholder="Ex: Dr. João Silva"
            />
            <FormControl fullWidth>
              <InputLabel>Especialidade</InputLabel>
              <Select
                value={formData.specialty}
                label="Especialidade"
                onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
              >
                {specialties.map((specialty) => (
                  <MenuItem key={specialty} value={specialty}>
                    {specialty}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Observações"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              fullWidth
              multiline
              rows={3}
              placeholder="Ex: Observações especiais, instruções adicionais..."
            />
            <FormControl fullWidth>
              <InputLabel>Turno</InputLabel>
              <Select
                value={getShiftLabel(formData.shift)}
                label="Turno"
                onChange={(e) => setFormData({ ...formData, shift: getShiftValue(e.target.value as string) })}
              >
                {shifts.map((shift) => (
                  <MenuItem key={shift} value={shift}>
                    {shift}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Horário de Início"
                type="time"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="Horário de Fim"
                type="time"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Box>
            <TextField
              label="Data"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} disabled={saving}>Cancelar</Button>
          <Button 
            onClick={handleSave} 
            variant="contained" 
            disabled={saving}
            startIcon={saving ? <CircularProgress size={20} /> : null}
          >
            {saving ? 'Salvando...' : (editingSchedule ? 'Salvar' : 'Adicionar')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar para feedback */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={() => setSnackbarOpen(false)} 
          severity={error ? 'error' : 'success'}
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default SchedulesManagement;
