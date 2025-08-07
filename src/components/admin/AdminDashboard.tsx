import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  LinearProgress,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  IconButton,
  Button,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Snackbar,
  Alert,
  Tooltip,
  CircularProgress
} from '@mui/material';
import {
  Computer,
  Schedule,
  People,
  ReportProblem,
  TrendingUp,
  Warning,
  CheckCircle,
  Error,
  BookOnline,
  Refresh,
  LocalHospital,
  Memory,
  Edit,
  Add,
  Settings,
  Build,
  PersonAdd,
  ComputerOutlined
} from '@mui/icons-material';
import { LabStats } from '../../types';

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<LabStats>({
    totalComputers: 30,
    availableComputers: 22,
    occupiedComputers: 6,
    maintenanceComputers: 2,
    currentUsers: 18,
    todayReservations: 45,
    activeIssues: 3
  });

  const [recentActivity] = useState([
    { id: 1, user: 'João Silva', action: 'Reservou computador #15', time: '2 min atrás', type: 'reservation' },
    { id: 2, user: 'Maria Santos', action: 'Reportou problema no PC #8', time: '15 min atrás', type: 'issue' },
    { id: 3, user: 'Pedro Costa', action: 'Finalizou sessão no PC #3', time: '23 min atrás', type: 'session' },
    { id: 4, user: 'Ana Oliveira', action: 'Cancelou reserva', time: '1h atrás', type: 'cancellation' }
  ]);

  // Estados para edição rápida
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editType, setEditType] = useState<'computer' | 'schedule' | 'user' | 'issue' | null>(null);
  const [editData, setEditData] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error'>('success');

  // Função para mostrar snackbar
  const showSnackbar = (message: string, severity: 'success' | 'error' = 'success') => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  // Função para abrir modal de edição
  const handleOpenEdit = (type: 'computer' | 'schedule' | 'user' | 'issue', data: any = {}) => {
    setEditType(type);
    setEditData(data);
    setEditDialogOpen(true);
  };

  // Função para fechar modal de edição
  const handleCloseEdit = () => {
    setEditDialogOpen(false);
    setEditType(null);
    setEditData({});
  };

  // Função para salvar edições
  const handleSaveEdit = async () => {
    setLoading(true);
    try {
      // Aqui você integraria com os serviços Firebase
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simular delay
      
      switch (editType) {
        case 'computer':
          showSnackbar('Computador atualizado com sucesso!');
          break;
        case 'schedule':
          showSnackbar('Escala atualizada com sucesso!');
          break;
        case 'user':
          showSnackbar('Usuário atualizado com sucesso!');
          break;
        case 'issue':
          showSnackbar('Problema atualizado com sucesso!');
          break;
      }
      
      handleCloseEdit();
    } catch (error) {
      showSnackbar('Erro ao salvar alterações', 'error');
    } finally {
      setLoading(false);
    }
  };

  const [upcomingSchedules] = useState([
    { id: 1, monitor: 'Dr. Alok', shift: 'Tarde', time: '12:00 - 17:00', date: 'Hoje' },
    { id: 2, monitor: 'Dr. Finório', shift: 'Manhã', time: '08:00 - 12:00', date: 'Hoje' },
    { id: 3, monitor: 'Dr. Marven', shift: 'Noite', time: '18:00 - 22:00', date: 'Hoje' }
  ]);

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'reservation': return <BookOnline sx={{ color: '#00E5FF' }} />;
      case 'issue': return <ReportProblem sx={{ color: '#FF9800' }} />;
      case 'session': return <Computer sx={{ color: '#4CAF50' }} />;
      case 'cancellation': return <Error sx={{ color: '#F44336' }} />;
      default: return <Computer sx={{ color: '#B0BEC5' }} />;
    }
  };

  const StatCard: React.FC<{
    title: string;
    value: number;
    icon: React.ReactNode;
    color: string;
    subtitle?: string;
    progress?: number;
  }> = ({ title, value, icon, color, subtitle, progress }) => (
    <Card sx={{ height: '100%', position: 'relative', overflow: 'visible' }}>
      <CardContent sx={{ p: 3 }}>
        {/* Botão de edição rápida */}
        <Tooltip title="Editar configurações">
          <IconButton
            size="small"
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              bgcolor: 'rgba(255, 255, 255, 0.1)',
              '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.2)' }
            }}
            onClick={() => {
              if (title.includes('Computadores')) {
                handleOpenEdit('computer', { type: 'stats' });
              } else if (title.includes('Usuários')) {
                handleOpenEdit('user', { type: 'stats' });
              } else if (title.includes('Problemas')) {
                handleOpenEdit('issue', { type: 'stats' });
              }
            }}
          >
            <Edit sx={{ fontSize: 16, color: 'white' }} />
          </IconButton>
        </Tooltip>
        
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box>
            <Typography variant="h3" sx={{ fontWeight: 700, color, mb: 0.5 }}>
              {value}
            </Typography>
            <Typography variant="body2" sx={{ color: '#B0BEC5', fontWeight: 500 }}>
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="body2" sx={{ color: '#B0BEC5', fontSize: '0.75rem' }}>
                {subtitle}
              </Typography>
            )}
          </Box>
          <Box
            sx={{
              p: 2,
              borderRadius: '16px',
              background: `${color}20`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {icon}
          </Box>
        </Box>
        {progress !== undefined && (
          <Box>
            <LinearProgress
              variant="determinate"
              value={progress}
              sx={{
                height: 6,
                borderRadius: 3,
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                '& .MuiLinearProgress-bar': {
                  borderRadius: 3,
                  background: `linear-gradient(45deg, ${color}, ${color}CC)`
                }
              }}
            />
            <Typography variant="body2" sx={{ color: '#B0BEC5', mt: 1, fontSize: '0.75rem' }}>
              {progress.toFixed(1)}% de capacidade
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            Dashboard Administrativo
          </Typography>
          <Typography variant="body1" sx={{ color: '#B0BEC5' }}>
            Visão geral da sala de informática em tempo real
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<Refresh />}
          sx={{
            borderColor: '#0066CC',
            color: '#0066CC',
            '&:hover': {
              borderColor: '#00E5FF',
              color: '#00E5FF',
              background: 'rgba(0, 229, 255, 0.1)'
            }
          }}
        >
          Atualizar
        </Button>
      </Box>

      {/* Stats Cards */}
      <Box sx={{ display: 'flex', gap: 3, mb: 4, flexWrap: 'wrap' }}>
        <Box sx={{ flex: '1 1 250px', minWidth: '250px' }}>
          <StatCard
            title="Computadores Disponíveis"
            value={stats.availableComputers}
            icon={<Computer sx={{ fontSize: 32, color: '#4CAF50' }} />}
            color="#4CAF50"
            subtitle={`${stats.totalComputers} total`}
            progress={(stats.availableComputers / stats.totalComputers) * 100}
          />
        </Box>
        <Box sx={{ flex: '1 1 250px', minWidth: '250px' }}>
          <StatCard
            title="Usuários Ativos"
            value={stats.currentUsers}
            icon={<People sx={{ fontSize: 32, color: '#00E5FF' }} />}
            color="#00E5FF"
            subtitle="Sessões ativas"
          />
        </Box>
        <Box sx={{ flex: '1 1 250px', minWidth: '250px' }}>
          <StatCard
            title="Reservas Hoje"
            value={stats.todayReservations}
            icon={<BookOnline sx={{ fontSize: 32, color: '#0066CC' }} />}
            color="#0066CC"
            subtitle="Agendamentos"
          />
        </Box>
        <Box sx={{ flex: '1 1 250px', minWidth: '250px' }}>
          <StatCard
            title="Problemas Ativos"
            value={stats.activeIssues}
            icon={<ReportProblem sx={{ fontSize: 32, color: '#FF9800' }} />}
            color="#FF9800"
            subtitle="Requer atenção"
          />
        </Box>
      </Box>

      <Box sx={{ display: 'flex', gap: 3, mb: 4, flexWrap: 'wrap' }}>
        {/* Recent Activity */}
        <Box sx={{ flex: '1 1 400px', minWidth: '400px' }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <TrendingUp sx={{ color: '#00E5FF', mr: 2 }} />
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Atividade Recente
                  </Typography>
                </Box>
                <Tooltip title="Gerenciar atividades">
                  <IconButton
                    size="small"
                    onClick={() => handleOpenEdit('user', { type: 'activity' })}
                    sx={{ color: '#00E5FF' }}
                  >
                    <Settings sx={{ fontSize: 18 }} />
                  </IconButton>
                </Tooltip>
              </Box>
              <List sx={{ p: 0 }}>
                {recentActivity.map((activity, index) => (
                  <React.Fragment key={activity.id}>
                    <ListItem sx={{ px: 0, py: 1 }}>
                      <ListItemAvatar>
                        <Avatar sx={{ width: 36, height: 36, background: 'transparent' }}>
                          {getActivityIcon(activity.type)}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={activity.action}
                        secondary={`${activity.user} • ${activity.time}`}
                        primaryTypographyProps={{
                          fontSize: '0.875rem',
                          fontWeight: 500
                        }}
                        secondaryTypographyProps={{
                          fontSize: '0.75rem',
                          color: '#B0BEC5',
                          sx: { mt: 0.5 }
                        }}
                      />
                    </ListItem>
                    {index < recentActivity.length - 1 && (
                      <Divider sx={{ borderColor: 'rgba(176, 190, 197, 0.1)' }} />
                    )}
                  </React.Fragment>
                ))}
              </List>
            </CardContent>
          </Card>
        </Box>

        {/* Monitor Schedule */}
        <Box sx={{ flex: '1 1 400px', minWidth: '400px' }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Schedule sx={{ color: '#0066CC', mr: 2 }} />
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Escala de Monitores - Hoje
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Tooltip title="Adicionar escala">
                    <IconButton
                      size="small"
                      onClick={() => handleOpenEdit('schedule', { type: 'add' })}
                      sx={{ color: '#4CAF50' }}
                    >
                      <Add sx={{ fontSize: 18 }} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Gerenciar escalas">
                    <IconButton
                      size="small"
                      onClick={() => handleOpenEdit('schedule', { type: 'manage' })}
                      sx={{ color: '#0066CC' }}
                    >
                      <Settings sx={{ fontSize: 18 }} />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
              <List sx={{ p: 0 }}>
                {upcomingSchedules.map((schedule, index) => (
                  <React.Fragment key={schedule.id}>
                    <ListItem sx={{ px: 0, py: 2 }}>
                      <ListItemAvatar>
                        <Avatar
                          sx={{
                            width: 40,
                            height: 40,
                            background: 'linear-gradient(45deg, #0066CC, #00E5FF)',
                            fontSize: '0.875rem',
                            fontWeight: 600
                          }}
                        >
                          {schedule.monitor.split(' ').map(n => n[0]).join('')}
                        </Avatar>
                      </ListItemAvatar>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="body2" sx={{ fontSize: '0.875rem', fontWeight: 500, mb: 0.5 }}>
                          {schedule.monitor}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Chip
                            label={schedule.shift}
                            size="small"
                            sx={{
                              background: schedule.shift === 'Manhã' ? '#4CAF50' :
                                         schedule.shift === 'Tarde' ? '#FF9800' : '#9C27B0',
                              color: '#FFFFFF',
                              fontSize: '0.75rem',
                              height: 20
                            }}
                          />
                          <Typography variant="body2" sx={{ color: '#B0BEC5', fontSize: '0.75rem' }}>
                            {schedule.time}
                          </Typography>
                        </Box>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Chip
                          icon={<CheckCircle />}
                          label="Ativo"
                          size="small"
                          sx={{
                            background: 'rgba(76, 175, 80, 0.2)',
                            color: '#4CAF50',
                            border: '1px solid rgba(76, 175, 80, 0.3)',
                            fontSize: '0.75rem'
                          }}
                        />
                        <Tooltip title="Editar escala">
                          <IconButton
                            size="small"
                            onClick={() => handleOpenEdit('schedule', { 
                              type: 'edit', 
                              data: schedule 
                            })}
                            sx={{ color: '#0066CC' }}
                          >
                            <Edit sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </ListItem>
                    {index < upcomingSchedules.length - 1 && (
                      <Divider sx={{ borderColor: 'rgba(176, 190, 197, 0.1)' }} />
                    )}
                  </React.Fragment>
                ))}
              </List>
            </CardContent>
          </Card>
        </Box>
      </Box>

      {/* System Status */}
      <Card>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <Memory sx={{ color: '#4CAF50', mr: 2 }} />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Status do Sistema
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
            <Box sx={{ flex: '1 1 200px', textAlign: 'center' }}>
              <CheckCircle sx={{ fontSize: 48, color: '#4CAF50', mb: 1 }} />
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                Sistema Online
              </Typography>
              <Typography variant="body2" sx={{ color: '#B0BEC5' }}>
                Funcionando normalmente
              </Typography>
            </Box>
            <Box sx={{ flex: '1 1 200px', textAlign: 'center' }}>
              <LocalHospital sx={{ fontSize: 48, color: '#0066CC', mb: 1 }} />
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                Rede Médica
              </Typography>
              <Typography variant="body2" sx={{ color: '#B0BEC5' }}>
                Conectado
              </Typography>
            </Box>
            <Box sx={{ flex: '1 1 200px', textAlign: 'center' }}>
              <Warning sx={{ fontSize: 48, color: '#FF9800', mb: 1 }} />
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                Manutenção
              </Typography>
              <Typography variant="body2" sx={{ color: '#B0BEC5' }}>
                2 computadores
              </Typography>
            </Box>
            <Box sx={{ flex: '1 1 200px', textAlign: 'center' }}>
              <TrendingUp sx={{ fontSize: 48, color: '#00E5FF', mb: 1 }} />
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                Performance
              </Typography>
              <Typography variant="body2" sx={{ color: '#B0BEC5' }}>
                Excelente
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Modal de Edição Rápida */}
      <Dialog open={editDialogOpen} onClose={handleCloseEdit} maxWidth="md" fullWidth>
        <DialogTitle>
          {editType === 'computer' && 'Gerenciar Computadores'}
          {editType === 'schedule' && 'Gerenciar Escalas'}
          {editType === 'user' && 'Gerenciar Usuários'}
          {editType === 'issue' && 'Gerenciar Problemas'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            {editType === 'computer' && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField
                  label="Número do Computador"
                  value={editData.number || ''}
                  onChange={(e) => setEditData({ ...editData, number: e.target.value })}
                  fullWidth
                  type="number"
                />
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={editData.status || 'available'}
                    label="Status"
                    onChange={(e) => setEditData({ ...editData, status: e.target.value })}
                  >
                    <MenuItem value="available">Disponível</MenuItem>
                    <MenuItem value="occupied">Ocupado</MenuItem>
                    <MenuItem value="maintenance">Manutenção</MenuItem>
                    <MenuItem value="reserved">Reservado</MenuItem>
                  </Select>
                </FormControl>
                <TextField
                  label="Especificações"
                  value={editData.specs || ''}
                  onChange={(e) => setEditData({ ...editData, specs: e.target.value })}
                  fullWidth
                  multiline
                  rows={3}
                  placeholder="Ex: Intel i7, 16GB RAM, Windows 11"
                />
              </Box>
            )}
            
            {editType === 'schedule' && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField
                  label="Nome do Monitor"
                  value={editData.monitor || ''}
                  onChange={(e) => setEditData({ ...editData, monitor: e.target.value })}
                  fullWidth
                />
                <FormControl fullWidth>
                  <InputLabel>Turno</InputLabel>
                  <Select
                    value={editData.shift || 'Manhã'}
                    label="Turno"
                    onChange={(e) => setEditData({ ...editData, shift: e.target.value })}
                  >
                    <MenuItem value="Manhã">Manhã</MenuItem>
                    <MenuItem value="Tarde">Tarde</MenuItem>
                    <MenuItem value="Noite">Noite</MenuItem>
                  </Select>
                </FormControl>
                <TextField
                  label="Horário"
                  value={editData.time || ''}
                  onChange={(e) => setEditData({ ...editData, time: e.target.value })}
                  fullWidth
                  placeholder="Ex: 08:00 - 12:00"
                />
                <TextField
                  label="Especialidade"
                  value={editData.specialty || ''}
                  onChange={(e) => setEditData({ ...editData, specialty: e.target.value })}
                  fullWidth
                  placeholder="Ex: Cardiologia, Neurologia"
                />
              </Box>
            )}
            
            {editType === 'user' && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField
                  label="Nome do Usuário"
                  value={editData.name || ''}
                  onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                  fullWidth
                />
                <TextField
                  label="Email"
                  value={editData.email || ''}
                  onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                  fullWidth
                  type="email"
                />
                <FormControl fullWidth>
                  <InputLabel>Role</InputLabel>
                  <Select
                    value={editData.role || 'user'}
                    label="Role"
                    onChange={(e) => setEditData({ ...editData, role: e.target.value })}
                  >
                    <MenuItem value="admin">Administrador</MenuItem>
                    <MenuItem value="monitor">Monitor</MenuItem>
                    <MenuItem value="user">Usuário</MenuItem>
                    <MenuItem value="student">Estudante</MenuItem>
                  </Select>
                </FormControl>
                <TextField
                  label="Departamento"
                  value={editData.department || ''}
                  onChange={(e) => setEditData({ ...editData, department: e.target.value })}
                  fullWidth
                />
              </Box>
            )}
            
            {editType === 'issue' && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField
                  label="Título do Problema"
                  value={editData.title || ''}
                  onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                  fullWidth
                />
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={editData.status || 'open'}
                    label="Status"
                    onChange={(e) => setEditData({ ...editData, status: e.target.value })}
                  >
                    <MenuItem value="open">Aberto</MenuItem>
                    <MenuItem value="in-progress">Em Progresso</MenuItem>
                    <MenuItem value="resolved">Resolvido</MenuItem>
                    <MenuItem value="closed">Fechado</MenuItem>
                  </Select>
                </FormControl>
                <FormControl fullWidth>
                  <InputLabel>Prioridade</InputLabel>
                  <Select
                    value={editData.priority || 'medium'}
                    label="Prioridade"
                    onChange={(e) => setEditData({ ...editData, priority: e.target.value })}
                  >
                    <MenuItem value="low">Baixa</MenuItem>
                    <MenuItem value="medium">Média</MenuItem>
                    <MenuItem value="high">Alta</MenuItem>
                    <MenuItem value="critical">Crítica</MenuItem>
                  </Select>
                </FormControl>
                <TextField
                  label="Resposta do Admin"
                  value={editData.adminResponse || ''}
                  onChange={(e) => setEditData({ ...editData, adminResponse: e.target.value })}
                  fullWidth
                  multiline
                  rows={3}
                  placeholder="Resposta ou solução para o problema..."
                />
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseEdit} disabled={loading}>
            Cancelar
          </Button>
          <Button 
            onClick={handleSaveEdit} 
            variant="contained" 
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : null}
          >
            {loading ? 'Salvando...' : 'Salvar Alterações'}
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
          severity={snackbarSeverity}
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AdminDashboard;
