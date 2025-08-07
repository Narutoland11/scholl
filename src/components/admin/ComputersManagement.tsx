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
  Alert,
  Snackbar,
  CircularProgress,
  Autocomplete
} from '@mui/material';
import {
  Computer,
  Add,
  Edit,
  Delete,
  Build,
  CheckCircle,
  Warning,
  Error,
  Refresh
} from '@mui/icons-material';
import { useComputers } from '../../hooks/useComputers';
import { ComputerService } from '../../services/computerService';
import { Computer as ComputerType } from '../../types';

const ComputersManagement: React.FC = () => {
  const { computers, loading, loadComputers } = useComputers();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingComputer, setEditingComputer] = useState<ComputerType | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [formData, setFormData] = useState({
    number: '',
    cpu: '',
    ram: '',
    os: 'Windows 11',
    software: [] as string[],
    status: 'available' as ComputerType['status']
  });

  const availableSoftware = [
    'Microsoft Office',
    'Adobe Photoshop',
    'Adobe Illustrator',
    'AutoCAD',
    'Visual Studio',
    'SPSS',
    'MATLAB',
    'R Studio',
    'Python',
    'Java IDE',
    'Chrome',
    'Firefox',
    'VLC Media Player',
    'Zoom',
    'Teams'
  ];

  const showSnackbar = (message: string) => {
    setSnackbarMessage(message);
    setSnackbarOpen(true);
  };

  const getStatusColor = (status: ComputerType['status']) => {
    switch (status) {
      case 'available': return '#4CAF50';
      case 'occupied': return '#FF9800';
      case 'maintenance': return '#F44336';
      case 'reserved': return '#2196F3';
      default: return '#9E9E9E';
    }
  };

  const getStatusIcon = (status: ComputerType['status']) => {
    switch (status) {
      case 'available': return <CheckCircle />;
      case 'occupied': return <Computer />;
      case 'maintenance': return <Build />;
      case 'reserved': return <Warning />;
      default: return <Error />;
    }
  };

  const getStatusLabel = (status: ComputerType['status']) => {
    switch (status) {
      case 'available': return 'Disponível';
      case 'occupied': return 'Ocupado';
      case 'maintenance': return 'Manutenção';
      case 'reserved': return 'Reservado';
      default: return 'Desconhecido';
    }
  };

  const handleOpenDialog = (computer?: ComputerType) => {
    if (computer) {
      setEditingComputer(computer);
      setFormData({
        number: computer.number.toString(),
        cpu: computer.specifications.cpu,
        ram: computer.specifications.ram,
        os: computer.specifications.os,
        software: computer.specifications.software,
        status: computer.status
      });
    } else {
      setEditingComputer(null);
      setFormData({
        number: '',
        cpu: '',
        ram: '',
        os: 'Windows 11',
        software: [],
        status: 'available'
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingComputer(null);
  };

  const handleSave = async () => {
    if (!formData.number || !formData.cpu || !formData.ram) {
      showSnackbar('Número, CPU e RAM são obrigatórios');
      return;
    }

    try {
      setSaving(true);
      
      if (editingComputer) {
        // Atualizar computador existente
        const computerData = {
          number: parseInt(formData.number),
          status: formData.status as ComputerType['status'],
          specifications: {
            cpu: formData.cpu,
            ram: formData.ram,
            os: formData.os,
            software: formData.software
          }
        };
        await ComputerService.updateComputer(editingComputer.id, computerData);
        showSnackbar('Computador atualizado com sucesso!');
      } else {
        // Adicionar novo computador
        const newComputer = {
          number: parseInt(formData.number),
          status: formData.status as ComputerType['status'],
          specifications: {
            cpu: formData.cpu,
            ram: formData.ram,
            os: formData.os,
            software: formData.software
          }
        };
        await ComputerService.createComputer(newComputer);
        showSnackbar('Computador criado com sucesso!');
      }
      
      handleCloseDialog();
      await loadComputers();
    } catch (err: any) {
      console.error('Erro ao salvar computador:', err);
      showSnackbar('Erro ao salvar computador. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (computer: ComputerType, newStatus: ComputerType['status']) => {
    try {
      const updatedComputer = {
        ...computer,
        status: newStatus,
        updatedAt: new Date()
      };
      
      await ComputerService.updateComputer(computer.id, updatedComputer);
      showSnackbar(`Status alterado para ${getStatusLabel(newStatus)}`);
      await loadComputers();
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      showSnackbar('Erro ao atualizar status');
    }
  };

  const handleSetMaintenance = async (computer: ComputerType) => {
    try {
      await handleStatusChange(computer, 'maintenance');
    } catch (error) {
      console.error('Erro ao colocar em manutenção:', error);
    }
  };

  const handleDeleteComputer = async (computerId: string) => {
    if (!window.confirm('Tem certeza que deseja excluir este computador? Esta ação não pode ser desfeita.')) {
      return;
    }

    try {
      await ComputerService.deleteComputer(computerId);
      showSnackbar('Computador excluído com sucesso!');
      await loadComputers();
    } catch (err: any) {
      console.error('Erro ao excluir computador:', err);
      showSnackbar('Erro ao excluir computador');
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            Gerenciamento de Computadores
          </Typography>
          <Typography variant="body1" sx={{ color: '#666' }}>
            Controle e monitore todos os computadores do laboratório
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Refresh />}
          onClick={loadComputers}
          sx={{ mr: 2 }}
        >
          Atualizar
        </Button>
      </Box>

      {/* Estatísticas */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        {[
          { label: 'Total', value: computers.length, color: '#2196F3' },
          { label: 'Disponíveis', value: computers.filter(c => c.status === 'available').length, color: '#4CAF50' },
          { label: 'Ocupados', value: computers.filter(c => c.status === 'occupied').length, color: '#FF9800' },
          { label: 'Manutenção', value: computers.filter(c => c.status === 'maintenance').length, color: '#F44336' }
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

      {/* Tabela de Computadores */}
      <Card>
        <CardContent sx={{ p: 0 }}>
          <TableContainer component={Paper} elevation={0}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                  <TableCell><strong>Número</strong></TableCell>
                  <TableCell><strong>Especificações</strong></TableCell>
                  <TableCell><strong>Software</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                  <TableCell><strong>Última Manutenção</strong></TableCell>
                  <TableCell><strong>Ações</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {computers.map((computer) => (
                  <TableRow key={computer.id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Computer sx={{ color: '#0066CC' }} />
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                          #{computer.number}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {computer.specifications.cpu}
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#666' }}>
                        {computer.specifications.ram} • {computer.specifications.os}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                        {computer.specifications.software.slice(0, 3).map((software) => (
                          <Chip
                            key={software}
                            label={software}
                            size="small"
                            sx={{ fontSize: '0.7rem', bgcolor: '#e3f2fd', color: '#1976d2' }}
                          />
                        ))}
                        {computer.specifications.software.length > 3 && (
                          <Chip
                            label={`+${computer.specifications.software.length - 3}`}
                            size="small"
                            sx={{ fontSize: '0.7rem', bgcolor: '#f5f5f5' }}
                          />
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={getStatusIcon(computer.status)}
                        label={getStatusLabel(computer.status)}
                        sx={{
                          bgcolor: `${getStatusColor(computer.status)}20`,
                          color: getStatusColor(computer.status),
                          border: `1px solid ${getStatusColor(computer.status)}40`
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: '#666' }}>
                        {computer.lastMaintenance 
                          ? computer.lastMaintenance.toLocaleDateString('pt-BR')
                          : 'Nunca'
                        }
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Tooltip title="Editar">
                          <IconButton
                            size="small"
                            onClick={() => handleOpenDialog(computer)}
                            sx={{ color: '#1976d2' }}
                          >
                            <Edit />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Colocar em Manutenção">
                          <IconButton
                            size="small"
                            onClick={() => handleSetMaintenance(computer)}
                            sx={{ color: '#f57c00' }}
                            disabled={computer.status === 'maintenance'}
                          >
                            <Build />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Excluir">
                          <IconButton
                            size="small"
                            onClick={() => handleDeleteComputer(computer.id)}
                            sx={{ color: '#d32f2f' }}
                          >
                            <Delete />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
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

      {/* Dialog para Adicionar/Editar Computador */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingComputer ? 'Editar Computador' : 'Adicionar Novo Computador'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
            <TextField
              label="Número do Computador"
              value={formData.number}
              onChange={(e) => setFormData({ ...formData, number: e.target.value })}
              type="number"
              fullWidth
            />
            <TextField
              label="Processador (CPU)"
              value={formData.cpu}
              onChange={(e) => setFormData({ ...formData, cpu: e.target.value })}
              fullWidth
              placeholder="Ex: Intel Core i7-10700"
            />
            <TextField
              label="Memória RAM"
              value={formData.ram}
              onChange={(e) => setFormData({ ...formData, ram: e.target.value })}
              fullWidth
              placeholder="Ex: 16GB DDR4"
            />
            <FormControl fullWidth>
              <InputLabel>Sistema Operacional</InputLabel>
              <Select
                value={formData.os}
                label="Sistema Operacional"
                onChange={(e) => setFormData({ ...formData, os: e.target.value })}
              >
                <MenuItem value="Windows 11">Windows 11</MenuItem>
                <MenuItem value="Windows 10">Windows 10</MenuItem>
                <MenuItem value="Linux Ubuntu">Linux Ubuntu</MenuItem>
                <MenuItem value="macOS">macOS</MenuItem>
              </Select>
            </FormControl>
            <Autocomplete
              multiple
              options={availableSoftware}
              value={formData.software}
              onChange={(_, newValue) => setFormData({ ...formData, software: newValue })}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Softwares Instalados"
                  placeholder="Selecione os softwares"
                />
              )}
              renderTags={(value, getTagProps) =>
                value.map((option, index) => (
                  <Chip
                    variant="outlined"
                    label={option}
                    size="small"
                    {...getTagProps({ index })}
                  />
                ))
              }
            />
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={formData.status}
                label="Status"
                onChange={(e) => setFormData({ ...formData, status: e.target.value as ComputerType['status'] })}
              >
                <MenuItem value="available">Disponível</MenuItem>
                <MenuItem value="maintenance">Manutenção</MenuItem>
                <MenuItem value="occupied">Ocupado</MenuItem>
                <MenuItem value="reserved">Reservado</MenuItem>
              </Select>
            </FormControl>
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
            {saving ? 'Salvando...' : (editingComputer ? 'Salvar' : 'Adicionar')}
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

export default ComputersManagement;
