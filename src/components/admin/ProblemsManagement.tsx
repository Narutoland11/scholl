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
  Tabs,
  Tab,
  Grid,
  Alert,
  CircularProgress,
  Avatar,
  Tooltip,
  Fab,
  Snackbar
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  CheckCircle,
  Warning,
  Error as ErrorIcon,
  Assignment,
  Computer,
  Build,
  BugReport,
  ReportProblem,
  Refresh
} from '@mui/icons-material';
import { Issue } from '../../types';
import { useIssues, useIssueStats } from '../../hooks/useIssues';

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

const ProblemsManagement: React.FC = () => {
  const { issues, loading, error, updateIssue, deleteIssue, assignIssue, resolveIssue } = useIssues();
  const { stats } = useIssueStats();

  const [tabValue, setTabValue] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [responseDialogOpen, setResponseDialogOpen] = useState(false);
  const [editingIssue, setEditingIssue] = useState<Issue | null>(null);
  const [respondingIssue, setRespondingIssue] = useState<Issue | null>(null);
  const [saving, setSaving] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'other' as Issue['type'],
    priority: 'medium' as Issue['priority'],
    computerNumber: '',
    assignedTo: ''
  });
  const [responseData, setResponseData] = useState({
    response: '',
    status: 'in-progress' as Issue['status'],
    resolution: ''
  });

  const showSnackbar = (message: string) => {
    setSnackbarMessage(message);
    setSnackbarOpen(true);
  };

  const getTypeColor = (type: Issue['type']) => {
    switch (type) {
      case 'hardware': return '#F44336';
      case 'software': return '#2196F3';
      case 'network': return '#FF9800';
      case 'other': return '#9C27B0';
      default: return '#9E9E9E';
    }
  };

  const getTypeIcon = (type: Issue['type']) => {
    switch (type) {
      case 'hardware': return <Build />;
      case 'software': return <BugReport />;
      case 'network': return <Computer />;
      case 'other': return <ReportProblem />;
      default: return <ErrorIcon />;
    }
  };

  const getTypeLabel = (type: Issue['type']) => {
    switch (type) {
      case 'hardware': return 'Hardware';
      case 'software': return 'Software';
      case 'network': return 'Rede';
      case 'other': return 'Outro';
      default: return 'Desconhecido';
    }
  };

  const getPriorityColor = (priority: Issue['priority']) => {
    switch (priority) {
      case 'low': return '#4CAF50';
      case 'medium': return '#FF9800';
      case 'high': return '#F44336';
      case 'critical': return '#9C27B0';
      default: return '#9E9E9E';
    }
  };

  const getPriorityLabel = (priority: Issue['priority']) => {
    switch (priority) {
      case 'low': return 'Baixa';
      case 'medium': return 'Média';
      case 'high': return 'Alta';
      case 'critical': return 'Crítica';
      default: return 'Desconhecida';
    }
  };

  const getStatusColor = (status: Issue['status']) => {
    switch (status) {
      case 'open': return '#F44336';
      case 'in-progress': return '#FF9800';
      case 'resolved': return '#4CAF50';
      case 'closed': return '#9E9E9E';
      default: return '#9E9E9E';
    }
  };

  const getStatusLabel = (status: Issue['status']) => {
    switch (status) {
      case 'open': return 'Aberto';
      case 'in-progress': return 'Em Andamento';
      case 'resolved': return 'Resolvido';
      case 'closed': return 'Fechado';
      default: return 'Desconhecido';
    }
  };



  const handleOpenDialog = (issue?: Issue) => {
    if (issue) {
      setEditingIssue(issue);
      setFormData({
        title: issue.title,
        description: issue.description,
        type: issue.type,
        priority: issue.priority,
        computerNumber: issue.computerNumber?.toString() || '',
        assignedTo: issue.assignedTo || ''
      });
    } else {
      setEditingIssue(null);
      setFormData({
        title: '',
        description: '',
        type: 'other',
        priority: 'medium',
        computerNumber: '',
        assignedTo: ''
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingIssue(null);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      
      if (editingIssue) {
        // Atualizar problema existente
        const updatedIssue = {
          ...editingIssue,
          title: formData.title,
          description: formData.description,
          type: formData.type,
          priority: formData.priority,
          computerNumber: formData.computerNumber ? parseInt(formData.computerNumber) : undefined,
          assignedTo: formData.assignedTo || undefined,
          updatedAt: new Date()
        };
        await updateIssue(editingIssue.id, updatedIssue);
        showSnackbar('Problema atualizado com sucesso!');
      } else {
        // Criar novo problema
        const newIssue: Omit<Issue, 'id'> = {
          title: formData.title,
          description: formData.description,
          type: formData.type,
          priority: formData.priority,
          status: 'open',
          computerNumber: formData.computerNumber ? parseInt(formData.computerNumber) : undefined,
          assignedTo: formData.assignedTo || undefined,
          reportedBy: 'Admin', // Seria o usuário atual
          reporterName: 'Administrador',
          createdAt: new Date(),
          updatedAt: new Date()
        };
        // Aqui você chamaria o serviço para criar o issue
        showSnackbar('Problema reportado com sucesso!');
      }
      
      handleCloseDialog();
    } catch (err: any) {
      console.error('Erro ao salvar problema:', err);
      showSnackbar('Erro ao salvar problema. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (issueId: string, newStatus: Issue['status']) => {
    try {
      await updateIssue(issueId, { 
        status: newStatus,
        updatedAt: new Date()
      });
      showSnackbar(`Status alterado para ${getStatusLabel(newStatus)}`);
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      showSnackbar('Erro ao atualizar status');
    }
  };

  const handleDelete = async (issueId: string) => {
    if (!window.confirm('Tem certeza que deseja excluir este problema? Esta ação não pode ser desfeita.')) {
      return;
    }

    try {
      await deleteIssue(issueId);
      showSnackbar('Problema excluído com sucesso!');
    } catch (error) {
      console.error('Erro ao excluir problema:', error);
      showSnackbar('Erro ao excluir problema');
    }
  };

  const handleOpenResponseDialog = (issue: Issue) => {
    setRespondingIssue(issue);
    setResponseData({
      response: issue.adminResponse || '',
      status: issue.status,
      resolution: issue.resolution || ''
    });
    setResponseDialogOpen(true);
  };

  const handleCloseResponseDialog = () => {
    setResponseDialogOpen(false);
    setRespondingIssue(null);
  };

  const handleSaveResponse = async () => {
    if (!respondingIssue || !responseData.response) {
      showSnackbar('Resposta é obrigatória');
      return;
    }

    try {
      setSaving(true);
      
      const updatedIssue = {
        ...respondingIssue,
        adminResponse: responseData.response,
        status: responseData.status,
        resolution: responseData.resolution || undefined,
        respondedAt: new Date(),
        updatedAt: new Date()
      };
      
      await updateIssue(respondingIssue.id, updatedIssue);
      showSnackbar('Resposta enviada com sucesso!');
      handleCloseResponseDialog();
    } catch (err: any) {
      console.error('Erro ao enviar resposta:', err);
      showSnackbar('Erro ao enviar resposta. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  const handleAssignIssue = async (issueId: string, assignedTo: string) => {
    try {
      await assignIssue(issueId, assignedTo);
      showSnackbar(`Problema atribuído para ${assignedTo}`);
    } catch (error) {
      console.error('Erro ao atribuir problema:', error);
      showSnackbar('Erro ao atribuir problema');
    }
  };

  const handleResolveIssue = async (issueId: string, resolution: string) => {
    try {
      await resolveIssue(issueId, resolution);
      showSnackbar('Problema resolvido com sucesso!');
    } catch (error) {
      console.error('Erro ao resolver problema:', error);
      showSnackbar('Erro ao resolver problema');
    }
  };

  const filterIssuesByStatus = (issuesList: Issue[], status: string) => {
    if (status === 'high-priority') {
      return issuesList.filter(issue => issue.priority === 'high' || issue.priority === 'critical');
    }
    return issuesList.filter(issue => issue.status === status);
  };

  const getTabIssues = (tabIndex: number) => {
    switch (tabIndex) {
      case 0: return filterIssuesByStatus(issues, 'open');
      case 1: return filterIssuesByStatus(issues, 'in-progress');
      case 2: return filterIssuesByStatus(issues, 'resolved');
      case 3: return filterIssuesByStatus(issues, 'high-priority');
      default: return issues;
    }
  };

  const renderIssuesTable = (issuesList: Issue[]) => (
    <TableContainer component={Paper} elevation={0}>
      <Table>
        <TableHead>
          <TableRow sx={{ bgcolor: '#f5f5f5' }}>
            <TableCell><strong>Problema</strong></TableCell>
            <TableCell><strong>Tipo</strong></TableCell>
            <TableCell><strong>Prioridade</strong></TableCell>
            <TableCell><strong>Status</strong></TableCell>
            <TableCell><strong>Computador</strong></TableCell>
            <TableCell><strong>Responsável</strong></TableCell>
            <TableCell><strong>Criado</strong></TableCell>
            <TableCell><strong>Ações</strong></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {issuesList.map((issue) => (
            <TableRow key={issue.id} hover>
              <TableCell>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                    {issue.title}
                  </Typography>
                  <Typography 
                    variant="caption" 
                    sx={{ 
                      color: '#666',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}
                  >
                    {issue.description}
                  </Typography>
                </Box>
              </TableCell>
              <TableCell>
                <Chip
                  icon={getTypeIcon(issue.type)}
                  label={getTypeLabel(issue.type)}
                  size="small"
                  sx={{
                    bgcolor: `${getTypeColor(issue.type)}20`,
                    color: getTypeColor(issue.type),
                    border: `1px solid ${getTypeColor(issue.type)}40`,
                    fontSize: '0.75rem'
                  }}
                />
              </TableCell>
              <TableCell>
                <Chip
                  label={getPriorityLabel(issue.priority)}
                  size="small"
                  sx={{
                    bgcolor: `${getPriorityColor(issue.priority)}20`,
                    color: getPriorityColor(issue.priority),
                    border: `1px solid ${getPriorityColor(issue.priority)}40`,
                    fontSize: '0.75rem'
                  }}
                />
              </TableCell>
              <TableCell>
                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <Select
                    value={issue.status}
                    onChange={(e) => handleStatusChange(issue.id, e.target.value as Issue['status'])}
                    sx={{ fontSize: '0.75rem' }}
                  >
                    <MenuItem value="open">Aberto</MenuItem>
                    <MenuItem value="in-progress">Em Andamento</MenuItem>
                    <MenuItem value="resolved">Resolvido</MenuItem>
                    <MenuItem value="closed">Fechado</MenuItem>
                  </Select>
                </FormControl>
              </TableCell>
              <TableCell>
                {issue.computerNumber ? (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Computer sx={{ color: '#0066CC', fontSize: 16 }} />
                    <Typography variant="body2">#{issue.computerNumber}</Typography>
                  </Box>
                ) : (
                  <Typography variant="body2" sx={{ color: '#666' }}>-</Typography>
                )}
              </TableCell>
              <TableCell>
                {issue.assignedTo ? (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Avatar sx={{ width: 24, height: 24, bgcolor: '#0066CC', fontSize: '0.75rem' }}>
                      {issue.assignedTo.charAt(0)}
                    </Avatar>
                    <Typography variant="body2">{issue.assignedTo}</Typography>
                  </Box>
                ) : (
                  <Typography variant="body2" sx={{ color: '#666' }}>Não atribuído</Typography>
                )}
              </TableCell>
              <TableCell>
                <Typography variant="body2">
                  {issue.createdAt.toLocaleDateString('pt-BR')}
                </Typography>
                <Typography variant="caption" sx={{ color: '#666' }}>
                  {issue.createdAt.toLocaleTimeString('pt-BR', { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </Typography>
              </TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Tooltip title="Responder">
                    <IconButton
                      size="small"
                      onClick={() => handleOpenResponseDialog(issue)}
                      sx={{ color: '#4CAF50' }}
                    >
                      <Assignment />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Editar">
                    <IconButton
                      size="small"
                      onClick={() => handleOpenDialog(issue)}
                      sx={{ color: '#1976d2' }}
                    >
                      <Edit />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Excluir">
                    <IconButton
                      size="small"
                      onClick={() => handleDelete(issue.id)}
                      sx={{ color: '#f44336' }}
                    >
                      <Delete />
                    </IconButton>
                  </Tooltip>
                </Box>
              </TableCell>
            </TableRow>
          ))}
          {issuesList.length === 0 && (
            <TableRow>
              <TableCell colSpan={8} sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="body2" sx={{ color: '#666' }}>
                  Nenhum problema encontrado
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
            Gerenciamento de Problemas
          </Typography>
          <Typography variant="body1" sx={{ color: '#666' }}>
            Monitore e resolva problemas técnicos do laboratório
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
      <Box sx={{ 
        display: 'grid', 
        gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr 1fr' },
        gap: 3,
        mb: 3 
      }}>
        <Card>
          <CardContent sx={{ textAlign: 'center' }}>
            <ErrorIcon sx={{ fontSize: 40, color: '#F44336', mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#F44336' }}>
              {stats.open}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Problemas Abertos
            </Typography>
          </CardContent>
        </Card>
        <Card>
          <CardContent sx={{ textAlign: 'center' }}>
            <Build sx={{ fontSize: 40, color: '#FF9800', mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#FF9800' }}>
              {stats.inProgress}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Em Andamento
            </Typography>
          </CardContent>
        </Card>
        <Card>
          <CardContent sx={{ textAlign: 'center' }}>
            <CheckCircle sx={{ fontSize: 40, color: '#4CAF50', mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#4CAF50' }}>
              {stats.resolved}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Resolvidos
            </Typography>
          </CardContent>
        </Card>
        <Card>
          <CardContent sx={{ textAlign: 'center' }}>
            <Warning sx={{ fontSize: 40, color: '#FF5722', mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#FF5722' }}>
              {stats.byPriority.high + stats.byPriority.critical}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Alta Prioridade
            </Typography>
          </CardContent>
        </Card>
      </Box>

      {/* Tabs para Filtros */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
            <Tab label="Abertos" icon={<ErrorIcon />} iconPosition="start" />
            <Tab label="Em Andamento" icon={<Build />} iconPosition="start" />
            <Tab label="Resolvidos" icon={<CheckCircle />} iconPosition="start" />
            <Tab label="Alta Prioridade" icon={<Warning />} iconPosition="start" />
          </Tabs>
        </Box>

        <CardContent sx={{ p: 0 }}>
          <TabPanel value={tabValue} index={0}>
            {renderIssuesTable(getTabIssues(0))}
          </TabPanel>
          <TabPanel value={tabValue} index={1}>
            {renderIssuesTable(getTabIssues(1))}
          </TabPanel>
          <TabPanel value={tabValue} index={2}>
            {renderIssuesTable(getTabIssues(2))}
          </TabPanel>
          <TabPanel value={tabValue} index={3}>
            {renderIssuesTable(getTabIssues(3))}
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

      {/* Dialog para Adicionar/Editar Problema */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingIssue ? 'Editar Problema' : 'Reportar Novo Problema'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
            <TextField
              label="Título do Problema"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              fullWidth
              placeholder="Ex: Computador não liga"
            />
            <TextField
              label="Descrição Detalhada"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              fullWidth
              multiline
              rows={4}
              placeholder="Descreva o problema em detalhes..."
            />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <FormControl fullWidth>
                <InputLabel>Tipo do Problema</InputLabel>
                <Select
                  value={formData.type}
                  label="Tipo do Problema"
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as Issue['type'] })}
                >
                  <MenuItem value="hardware">Hardware</MenuItem>
                  <MenuItem value="software">Software</MenuItem>
                  <MenuItem value="network">Rede</MenuItem>
                  <MenuItem value="other">Outro</MenuItem>
                </Select>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel>Prioridade</InputLabel>
                <Select
                  value={formData.priority}
                  label="Prioridade"
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value as Issue['priority'] })}
                >
                  <MenuItem value="low">Baixa</MenuItem>
                  <MenuItem value="medium">Média</MenuItem>
                  <MenuItem value="high">Alta</MenuItem>
                  <MenuItem value="critical">Crítica</MenuItem>
                </Select>
              </FormControl>
            </Box>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Número do Computador"
                value={formData.computerNumber}
                onChange={(e) => setFormData({ ...formData, computerNumber: e.target.value })}
                type="number"
                fullWidth
                placeholder="Ex: 5"
              />
              <TextField
                label="Atribuir para"
                value={formData.assignedTo}
                onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                fullWidth
                placeholder="Ex: Técnico TI"
              />
            </Box>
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
            {saving ? 'Salvando...' : (editingIssue ? 'Salvar' : 'Reportar')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog para Responder ao Problema */}
      <Dialog open={responseDialogOpen} onClose={handleCloseResponseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          Responder ao Problema: {respondingIssue?.title}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
            {/* Informações do Problema */}
            <Card sx={{ bgcolor: '#f5f5f5', p: 2 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                Descrição do Problema:
              </Typography>
              <Typography variant="body2" sx={{ color: '#666', mb: 2 }}>
                {respondingIssue?.description}
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Chip
                  icon={getTypeIcon(respondingIssue?.type || 'other')}
                  label={getTypeLabel(respondingIssue?.type || 'other')}
                  size="small"
                  sx={{ bgcolor: `${getTypeColor(respondingIssue?.type || 'other')}20` }}
                />
                <Chip
                  label={getPriorityLabel(respondingIssue?.priority || 'medium')}
                  size="small"
                  sx={{ bgcolor: `${getPriorityColor(respondingIssue?.priority || 'medium')}20` }}
                />
                {respondingIssue?.computerNumber && (
                  <Chip
                    icon={<Computer />}
                    label={`Computador #${respondingIssue.computerNumber}`}
                    size="small"
                    sx={{ bgcolor: '#e3f2fd' }}
                  />
                )}
              </Box>
            </Card>

            {/* Resposta do Administrador */}
            <TextField
              label="Resposta do Administrador"
              value={responseData.response}
              onChange={(e) => setResponseData({ ...responseData, response: e.target.value })}
              fullWidth
              multiline
              rows={4}
              placeholder="Digite sua resposta ao problema..."
              required
            />

            {/* Status e Resolução */}
            <Box sx={{ display: 'flex', gap: 2 }}>
              <FormControl fullWidth>
                <InputLabel>Novo Status</InputLabel>
                <Select
                  value={responseData.status}
                  label="Novo Status"
                  onChange={(e) => setResponseData({ ...responseData, status: e.target.value as Issue['status'] })}
                >
                  <MenuItem value="open">Aberto</MenuItem>
                  <MenuItem value="in-progress">Em Andamento</MenuItem>
                  <MenuItem value="resolved">Resolvido</MenuItem>
                  <MenuItem value="closed">Fechado</MenuItem>
                </Select>
              </FormControl>
            </Box>

            {/* Campo de Resolução (apenas se status for resolvido) */}
            {responseData.status === 'resolved' && (
              <TextField
                label="Descrição da Resolução"
                value={responseData.resolution}
                onChange={(e) => setResponseData({ ...responseData, resolution: e.target.value })}
                fullWidth
                multiline
                rows={3}
                placeholder="Descreva como o problema foi resolvido..."
              />
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseResponseDialog} disabled={saving}>Cancelar</Button>
          <Button 
            onClick={handleSaveResponse} 
            variant="contained" 
            disabled={saving || !responseData.response}
            startIcon={saving ? <CircularProgress size={20} /> : null}
          >
            {saving ? 'Enviando...' : 'Enviar Resposta'}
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

export default ProblemsManagement;
