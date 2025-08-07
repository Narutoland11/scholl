import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Switch,
  FormControlLabel,
  Divider,
  Button,
  Alert,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField
} from '@mui/material';
import {
  Notifications,
  Security,
  Palette,
  Language,
  Schedule,
  Computer,
  Email,
  Sms,
  VolumeUp,
  Delete,
  Warning,
  Save
} from '@mui/icons-material';

const UserSettings: React.FC = () => {
  const [settings, setSettings] = useState({
    notifications: {
      email: true,
      push: true,
      sms: false,
      sound: true,
      reservationReminders: true,
      systemUpdates: true,
      maintenanceAlerts: true
    },
    preferences: {
      theme: 'light',
      language: 'pt-BR',
      timezone: 'America/Sao_Paulo',
      defaultReservationDuration: 120,
      autoExtendSession: false
    },
    privacy: {
      shareUsageStats: false,
      allowDataCollection: true,
      showOnlineStatus: true
    }
  });

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSettingChange = (category: string, setting: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category as keyof typeof prev],
        [setting]: value
      }
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Aqui você implementaria a lógica para salvar no Firebase
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulação
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETAR CONTA') {
      return;
    }
    
    try {
      // Implementar lógica de exclusão de conta
      console.log('Excluindo conta...');
      setDeleteDialogOpen(false);
    } catch (error) {
      console.error('Erro ao excluir conta:', error);
    }
  };

  return (
    <Box sx={{ maxWidth: 900, mx: 'auto', p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 2, color: '#333' }}>
          ⚙️ Configurações
        </Typography>
        <Typography variant="body1" sx={{ color: '#666' }}>
          Personalize sua experiência no MedLab Scheduler
        </Typography>
      </Box>

      {success && (
        <Alert severity="success" sx={{ mb: 3, borderRadius: '12px' }}>
          Configurações salvas com sucesso!
        </Alert>
      )}

      {/* Notificações */}
      <Card elevation={3} sx={{ borderRadius: '16px', mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
            <Notifications sx={{ color: '#0066CC' }} />
            Notificações
          </Typography>

          <List sx={{ p: 0 }}>
            <ListItem sx={{ px: 0 }}>
              <ListItemIcon>
                <Email />
              </ListItemIcon>
              <ListItemText
                primary="Notificações por Email"
                secondary="Receber alertas e lembretes por email"
              />
              <ListItemSecondaryAction>
                <Switch
                  checked={settings.notifications.email}
                  onChange={(e) => handleSettingChange('notifications', 'email', e.target.checked)}
                />
              </ListItemSecondaryAction>
            </ListItem>

            <ListItem sx={{ px: 0 }}>
              <ListItemIcon>
                <Notifications />
              </ListItemIcon>
              <ListItemText
                primary="Notificações Push"
                secondary="Receber notificações no navegador"
              />
              <ListItemSecondaryAction>
                <Switch
                  checked={settings.notifications.push}
                  onChange={(e) => handleSettingChange('notifications', 'push', e.target.checked)}
                />
              </ListItemSecondaryAction>
            </ListItem>

            <ListItem sx={{ px: 0 }}>
              <ListItemIcon>
                <VolumeUp />
              </ListItemIcon>
              <ListItemText
                primary="Sons de Notificação"
                secondary="Reproduzir sons para alertas importantes"
              />
              <ListItemSecondaryAction>
                <Switch
                  checked={settings.notifications.sound}
                  onChange={(e) => handleSettingChange('notifications', 'sound', e.target.checked)}
                />
              </ListItemSecondaryAction>
            </ListItem>

            <Divider sx={{ my: 2 }} />

            <ListItem sx={{ px: 0 }}>
              <ListItemIcon>
                <Schedule />
              </ListItemIcon>
              <ListItemText
                primary="Lembretes de Reserva"
                secondary="Avisos sobre reservas próximas"
              />
              <ListItemSecondaryAction>
                <Switch
                  checked={settings.notifications.reservationReminders}
                  onChange={(e) => handleSettingChange('notifications', 'reservationReminders', e.target.checked)}
                />
              </ListItemSecondaryAction>
            </ListItem>

            <ListItem sx={{ px: 0 }}>
              <ListItemIcon>
                <Computer />
              </ListItemIcon>
              <ListItemText
                primary="Atualizações do Sistema"
                secondary="Notificações sobre manutenção e atualizações"
              />
              <ListItemSecondaryAction>
                <Switch
                  checked={settings.notifications.systemUpdates}
                  onChange={(e) => handleSettingChange('notifications', 'systemUpdates', e.target.checked)}
                />
              </ListItemSecondaryAction>
            </ListItem>
          </List>
        </CardContent>
      </Card>

      {/* Preferências */}
      <Card elevation={3} sx={{ borderRadius: '16px', mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
            <Palette sx={{ color: '#0066CC' }} />
            Preferências
          </Typography>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
            <FormControl fullWidth>
              <InputLabel>Tema</InputLabel>
              <Select
                value={settings.preferences.theme}
                label="Tema"
                onChange={(e) => handleSettingChange('preferences', 'theme', e.target.value)}
              >
                <MenuItem value="light">Claro</MenuItem>
                <MenuItem value="dark">Escuro</MenuItem>
                <MenuItem value="auto">Automático</MenuItem>
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Idioma</InputLabel>
              <Select
                value={settings.preferences.language}
                label="Idioma"
                onChange={(e) => handleSettingChange('preferences', 'language', e.target.value)}
              >
                <MenuItem value="pt-BR">Português (Brasil)</MenuItem>
                <MenuItem value="en-US">English (US)</MenuItem>
                <MenuItem value="es-ES">Español</MenuItem>
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Duração Padrão (minutos)</InputLabel>
              <Select
                value={settings.preferences.defaultReservationDuration}
                label="Duração Padrão (minutos)"
                onChange={(e) => handleSettingChange('preferences', 'defaultReservationDuration', e.target.value)}
              >
                <MenuItem value={60}>1 hora</MenuItem>
                <MenuItem value={120}>2 horas</MenuItem>
                <MenuItem value={180}>3 horas</MenuItem>
                <MenuItem value={240}>4 horas</MenuItem>
              </Select>
            </FormControl>

            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.preferences.autoExtendSession}
                    onChange={(e) => handleSettingChange('preferences', 'autoExtendSession', e.target.checked)}
                  />
                }
                label="Estender sessão automaticamente"
              />
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Privacidade */}
      <Card elevation={3} sx={{ borderRadius: '16px', mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
            <Security sx={{ color: '#0066CC' }} />
            Privacidade e Segurança
          </Typography>

          <List sx={{ p: 0 }}>
            <ListItem sx={{ px: 0 }}>
              <ListItemText
                primary="Compartilhar Estatísticas de Uso"
                secondary="Ajudar a melhorar o sistema compartilhando dados anônimos"
              />
              <ListItemSecondaryAction>
                <Switch
                  checked={settings.privacy.shareUsageStats}
                  onChange={(e) => handleSettingChange('privacy', 'shareUsageStats', e.target.checked)}
                />
              </ListItemSecondaryAction>
            </ListItem>

            <ListItem sx={{ px: 0 }}>
              <ListItemText
                primary="Mostrar Status Online"
                secondary="Permitir que outros vejam quando você está online"
              />
              <ListItemSecondaryAction>
                <Switch
                  checked={settings.privacy.showOnlineStatus}
                  onChange={(e) => handleSettingChange('privacy', 'showOnlineStatus', e.target.checked)}
                />
              </ListItemSecondaryAction>
            </ListItem>
          </List>
        </CardContent>
      </Card>

      {/* Zona de Perigo */}
      <Card elevation={3} sx={{ borderRadius: '16px', mb: 3, border: '2px solid #ffebee' }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, display: 'flex', alignItems: 'center', gap: 1, color: '#d32f2f' }}>
            <Warning sx={{ color: '#d32f2f' }} />
            Zona de Perigo
          </Typography>

          <Alert severity="error" sx={{ mb: 3, borderRadius: '12px' }}>
            <strong>Atenção:</strong> As ações abaixo são irreversíveis e podem resultar na perda permanente de dados.
          </Alert>

          <Button
            variant="outlined"
            color="error"
            startIcon={<Delete />}
            onClick={() => setDeleteDialogOpen(true)}
            sx={{ borderRadius: '20px' }}
          >
            Excluir Conta Permanentemente
          </Button>
        </CardContent>
      </Card>

      {/* Botão de Salvar */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
        <Button
          variant="contained"
          size="large"
          startIcon={<Save />}
          onClick={handleSave}
          disabled={saving}
          sx={{ borderRadius: '20px', px: 4 }}
        >
          {saving ? 'Salvando...' : 'Salvar Configurações'}
        </Button>
      </Box>

      {/* Dialog de Confirmação de Exclusão */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ color: '#d32f2f' }}>
          <Warning sx={{ mr: 1, verticalAlign: 'middle' }} />
          Excluir Conta Permanentemente
        </DialogTitle>
        <DialogContent>
          <Alert severity="error" sx={{ mb: 3 }}>
            Esta ação é <strong>irreversível</strong>. Todos os seus dados, reservas e histórico serão perdidos permanentemente.
          </Alert>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Para confirmar a exclusão da sua conta, digite <strong>DELETAR CONTA</strong> no campo abaixo:
          </Typography>
          <TextField
            fullWidth
            value={deleteConfirmText}
            onChange={(e) => setDeleteConfirmText(e.target.value)}
            placeholder="Digite: DELETAR CONTA"
            error={deleteConfirmText !== '' && deleteConfirmText !== 'DELETAR CONTA'}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>
            Cancelar
          </Button>
          <Button
            onClick={handleDeleteAccount}
            color="error"
            variant="contained"
            disabled={deleteConfirmText !== 'DELETAR CONTA'}
          >
            Excluir Conta
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UserSettings;
