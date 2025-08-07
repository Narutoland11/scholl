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
  Fab,
  Tooltip,
  Avatar,
  Tabs,
  Tab,
  Alert,
  Snackbar,
  CircularProgress
} from '@mui/material';
import {
  Person,
  Add,
  Edit,
  Delete,
  Block,
  CheckCircle,
  Email,
  Phone,
  School,
  Refresh,
  AdminPanelSettings,
  PersonAdd
} from '@mui/icons-material';
import { User } from '../../types';
import { UserService } from '../../services/userService';
import { useAuth } from '../../contexts/AuthContext';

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

const UsersManagement: React.FC = () => {
  const { currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);

  const [tabValue, setTabValue] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'user' as User['role'],
    department: '',
    phone: ''
  });

  const departments = [
    'Medicina',
    'Enfermagem',
    'Farmácia',
    'Fisioterapia',
    'Nutrição',
    'Psicologia',
    'Cardiologia',
    'Neurologia',
    'Pediatria',
    'TI'
  ];

  // Carregar usuários do Firebase
  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const usersData = await UserService.getAllUsers();
      setUsers(usersData);
    } catch (err: any) {
      console.error('Erro ao carregar usuários:', err);
      setError('Erro ao carregar usuários. Tente novamente.');
      showSnackbar('Erro ao carregar usuários');
    } finally {
      setLoading(false);
    }
  };

  const showSnackbar = (message: string) => {
    setSnackbarMessage(message);
    setSnackbarOpen(true);
  };

  const getRoleColor = (role: User['role']) => {
    switch (role) {
      case 'admin': return '#F44336';
      case 'monitor': return '#FF9800';
      case 'user': return '#4CAF50';
      default: return '#9E9E9E';
    }
  };

  const getRoleIcon = (role: User['role']) => {
    switch (role) {
      case 'admin': return <AdminPanelSettings />;
      case 'monitor': return <School />;
      case 'user': return <Person />;
      default: return <Person />;
    }
  };

  const getRoleLabel = (role: User['role']) => {
    switch (role) {
      case 'admin': return 'Administrador';
      case 'monitor': return 'Monitor';
      case 'user': return 'Usuário';
      default: return 'Desconhecido';
    }
  };

  const filterUsersByType = (users: User[], filter: string) => {
    switch (filter) {
      case 'active': return users.filter(u => u.isActive);
      case 'inactive': return users.filter(u => !u.isActive);
      case 'admins': return users.filter(u => u.role === 'admin');
      case 'monitors': return users.filter(u => u.role === 'monitor');
      default: return users;
    }
  };

  const handleOpenDialog = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department || '',
        phone: user.phone || ''
      });
    } else {
      setEditingUser(null);
      setFormData({
        name: '',
        email: '',
        role: 'user',
        department: '',
        phone: ''
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingUser(null);
  };

  const handleSave = async () => {
    if (!formData.name || !formData.email) {
      showSnackbar('Nome e email são obrigatórios');
      return;
    }

    try {
      setSaving(true);
      
      if (editingUser) {
        // Atualizar usuário existente
        const updatedUser = {
          ...editingUser,
          ...formData,
          updatedAt: new Date()
        };
        await UserService.updateUser(editingUser.id, updatedUser);
        showSnackbar('Usuário atualizado com sucesso!');
      } else {
        // Adicionar novo usuário
        const newUser: Omit<User, 'id'> = {
          ...formData,
          isActive: true,
          createdAt: new Date()
        };
        await UserService.createUser(newUser);
        showSnackbar('Usuário criado com sucesso!');
      }
      
      handleCloseDialog();
      await loadUsers(); // Recarregar lista
    } catch (err: any) {
      console.error('Erro ao salvar usuário:', err);
      showSnackbar('Erro ao salvar usuário. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (userId: string) => {
    try {
      const user = users.find(u => u.id === userId);
      if (!user) return;

      const updatedUser = {
        ...user,
        isActive: !user.isActive,
        updatedAt: new Date()
      };
      
      await UserService.updateUser(userId, updatedUser);
      showSnackbar(`Usuário ${updatedUser.isActive ? 'ativado' : 'desativado'} com sucesso!`);
      await loadUsers();
    } catch (err: any) {
      console.error('Erro ao alterar status do usuário:', err);
      showSnackbar('Erro ao alterar status do usuário');
    }
  };

  const handleDelete = async (userId: string) => {
    if (!window.confirm('Tem certeza que deseja excluir este usuário? Esta ação não pode ser desfeita.')) {
      return;
    }

    try {
      await UserService.deleteUser(userId);
      showSnackbar('Usuário excluído com sucesso!');
      await loadUsers();
    } catch (err: any) {
      console.error('Erro ao excluir usuário:', err);
      showSnackbar('Erro ao excluir usuário');
    }
  };

  const getTabUsers = (tabIndex: number) => {
    switch (tabIndex) {
      case 0: return filterUsersByType(users, 'active');
      case 1: return filterUsersByType(users, 'inactive');
      case 2: return filterUsersByType(users, 'admins');
      case 3: return filterUsersByType(users, 'monitors');
      default: return users;
    }
  };

  const renderUsersTable = (usersList: User[]) => (
    <TableContainer component={Paper} elevation={0}>
      <Table>
        <TableHead>
          <TableRow sx={{ bgcolor: '#f5f5f5' }}>
            <TableCell><strong>Usuário</strong></TableCell>
            <TableCell><strong>Função</strong></TableCell>
            <TableCell><strong>Departamento</strong></TableCell>
            <TableCell><strong>Contato</strong></TableCell>
            <TableCell><strong>Status</strong></TableCell>
            <TableCell><strong>Último Login</strong></TableCell>
            <TableCell><strong>Ações</strong></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {usersList.map((user) => (
            <TableRow key={user.id} hover>
              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ width: 40, height: 40, bgcolor: getRoleColor(user.role) }}>
                    {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </Avatar>
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {user.name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#666' }}>
                      {user.email}
                    </Typography>
                  </Box>
                </Box>
              </TableCell>
              <TableCell>
                <Chip
                  icon={getRoleIcon(user.role)}
                  label={getRoleLabel(user.role)}
                  size="small"
                  sx={{
                    bgcolor: `${getRoleColor(user.role)}20`,
                    color: getRoleColor(user.role),
                    border: `1px solid ${getRoleColor(user.role)}40`,
                    fontSize: '0.75rem'
                  }}
                />
              </TableCell>
              <TableCell>
                <Typography variant="body2">
                  {user.department || 'Não especificado'}
                </Typography>
              </TableCell>
              <TableCell>
                <Box>
                  {user.phone && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <Phone sx={{ fontSize: 14, color: '#666' }} />
                      <Typography variant="caption">{user.phone}</Typography>
                    </Box>
                  )}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Email sx={{ fontSize: 14, color: '#666' }} />
                    <Typography variant="caption">{user.email}</Typography>
                  </Box>
                </Box>
              </TableCell>
              <TableCell>
                <Chip
                  label={user.isActive ? 'Ativo' : 'Inativo'}
                  size="small"
                  sx={{
                    bgcolor: user.isActive ? '#4CAF5020' : '#F4433620',
                    color: user.isActive ? '#4CAF50' : '#F44336',
                    border: `1px solid ${user.isActive ? '#4CAF5040' : '#F4433640'}`,
                    fontSize: '0.75rem'
                  }}
                />
              </TableCell>
              <TableCell>
                {user.lastLogin ? (
                  <Box>
                    <Typography variant="body2">
                      {user.lastLogin.toLocaleDateString('pt-BR')}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#666' }}>
                      {user.lastLogin.toLocaleTimeString('pt-BR', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </Typography>
                  </Box>
                ) : (
                  <Typography variant="body2" sx={{ color: '#666' }}>
                    Nunca
                  </Typography>
                )}
              </TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Tooltip title="Editar">
                    <IconButton
                      size="small"
                      onClick={() => handleOpenDialog(user)}
                      sx={{ color: '#1976d2' }}
                    >
                      <Edit />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title={user.isActive ? 'Desativar' : 'Ativar'}>
                    <IconButton
                      size="small"
                      onClick={() => handleToggleActive(user.id)}
                      sx={{ color: user.isActive ? '#f57c00' : '#4caf50' }}
                    >
                      {user.isActive ? <Block /> : <CheckCircle />}
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Excluir">
                    <IconButton
                      size="small"
                      onClick={() => handleDelete(user.id)}
                      sx={{ color: '#f44336' }}
                      disabled={user.role === 'admin'}
                    >
                      <Delete />
                    </IconButton>
                  </Tooltip>
                </Box>
              </TableCell>
            </TableRow>
          ))}
          {usersList.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="body2" sx={{ color: '#666' }}>
                  Nenhum usuário encontrado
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
            Gerenciamento de Usuários
          </Typography>
          <Typography variant="body1" sx={{ color: '#666' }}>
            Gerencie usuários, permissões e acessos do sistema
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<Refresh />}
          onClick={loadUsers}
          disabled={loading}
        >
          {loading ? 'Carregando...' : 'Atualizar'}
        </Button>
      </Box>

      {/* Estatísticas */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        {[
          { 
            label: 'Total Usuários', 
            value: users.length, 
            color: '#2196F3' 
          },
          { 
            label: 'Ativos', 
            value: users.filter(u => u.isActive).length, 
            color: '#4CAF50' 
          },
          { 
            label: 'Administradores', 
            value: users.filter(u => u.role === 'admin').length, 
            color: '#F44336' 
          },
          { 
            label: 'Monitores', 
            value: users.filter(u => u.role === 'monitor').length, 
            color: '#FF9800' 
          },
          { 
            label: 'Usuários Comuns', 
            value: users.filter(u => u.role === 'user').length, 
            color: '#9C27B0' 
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
          <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
            <Tab label="Ativos" icon={<CheckCircle />} iconPosition="start" />
            <Tab label="Inativos" icon={<Block />} iconPosition="start" />
            <Tab label="Administradores" icon={<AdminPanelSettings />} iconPosition="start" />
            <Tab label="Monitores" icon={<School />} iconPosition="start" />
          </Tabs>
        </Box>

        <CardContent sx={{ p: 0 }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
              <CircularProgress size={40} />
              <Typography sx={{ ml: 2 }}>Carregando usuários...</Typography>
            </Box>
          ) : error ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 8 }}>
              <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>
              <Button variant="outlined" onClick={loadUsers}>
                Tentar Novamente
              </Button>
            </Box>
          ) : (
            <>
              <TabPanel value={tabValue} index={0}>
                {renderUsersTable(getTabUsers(0))}
              </TabPanel>
              <TabPanel value={tabValue} index={1}>
                {renderUsersTable(getTabUsers(1))}
              </TabPanel>
              <TabPanel value={tabValue} index={2}>
                {renderUsersTable(getTabUsers(2))}
              </TabPanel>
              <TabPanel value={tabValue} index={3}>
                {renderUsersTable(getTabUsers(3))}
              </TabPanel>
            </>
          )}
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
        <PersonAdd />
      </Fab>

      {/* Dialog para Adicionar/Editar Usuário */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingUser ? 'Editar Usuário' : 'Adicionar Novo Usuário'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
            <TextField
              label="Nome Completo"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              fullWidth
              placeholder="Ex: João Silva"
            />
            <TextField
              label="E-mail"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              fullWidth
              type="email"
              placeholder="Ex: joao.silva@email.com"
            />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <FormControl fullWidth>
                <InputLabel>Função</InputLabel>
                <Select
                  value={formData.role}
                  label="Função"
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as User['role'] })}
                >
                  <MenuItem value="user">Usuário</MenuItem>
                  <MenuItem value="monitor">Monitor</MenuItem>
                  <MenuItem value="admin">Administrador</MenuItem>
                </Select>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel>Departamento</InputLabel>
                <Select
                  value={formData.department}
                  label="Departamento"
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                >
                  {departments.map((dept) => (
                    <MenuItem key={dept} value={dept}>
                      {dept}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
            <TextField
              label="Telefone"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              fullWidth
              placeholder="Ex: (11) 99999-9999"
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
            {saving ? 'Salvando...' : (editingUser ? 'Salvar' : 'Adicionar')}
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

export default UsersManagement;
