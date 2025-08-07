import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Divider,
  Alert,
  Tabs,
  Tab,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import {
  Settings,
  Save,
  Restore,
  Security,
  Notifications,
  Schedule,
  Computer,
  ExpandMore,
  Refresh
} from '@mui/icons-material';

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

const ConfigurationsManagement: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [saveSuccess, setSaveSuccess] = useState(false);
  
  // Configurações Gerais
  const [generalSettings, setGeneralSettings] = useState({
    systemName: 'MedLab Scheduler',
    maxReservationHours: 4,
    advanceReservationDays: 7,
    autoLogoutMinutes: 30,
    maintenanceMode: false,
    allowGuestAccess: false
  });

  // Configurações de Segurança
  const [securitySettings, setSecuritySettings] = useState({
    passwordMinLength: 8,
    requireSpecialChars: true,
    sessionTimeoutMinutes: 120,
    maxLoginAttempts: 5,
    enableTwoFactor: false,
    auditLogging: true
  });

  // Configurações de Notificações
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    reservationReminders: true,
    maintenanceAlerts: true,
    systemUpdates: false,
    reminderMinutesBefore: 30,
    adminEmailAlerts: true
  });

  // Configurações de Horários
  const [scheduleSettings, setScheduleSettings] = useState({
    labOpenTime: '06:00',
    labCloseTime: '22:00',
    slotDurationMinutes: 60,
    breakBetweenSlots: 15,
    weekendAccess: true,
    holidayAccess: false
  });

  // Configurações de Computadores
  const [computerSettings, setComputerSettings] = useState({
    defaultMaintenanceInterval: 30,
    autoShutdownEnabled: true,
    shutdownTime: '23:00',
    softwareUpdateSchedule: 'weekly',
    backupFrequency: 'daily',
    diskCleanupEnabled: true
  });

  const handleSave = (category: string) => {
    // Aqui você implementaria a lógica para salvar as configurações
    console.log(`Salvando configurações de ${category}`);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleReset = (category: string) => {
    // Aqui você implementaria a lógica para resetar as configurações
    console.log(`Resetando configurações de ${category}`);
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            Configurações do Sistema
          </Typography>
          <Typography variant="body1" sx={{ color: '#666' }}>
            Gerencie as configurações gerais do sistema
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Refresh />}
          onClick={() => window.location.reload()}
        >
          Recarregar
        </Button>
      </Box>

      {/* Alert de Sucesso */}
      {saveSuccess && (
        <Alert severity="success" sx={{ mb: 3 }}>
          Configurações salvas com sucesso!
        </Alert>
      )}

      {/* Tabs para Categorias */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
            <Tab label="Geral" icon={<Settings />} iconPosition="start" />
            <Tab label="Segurança" icon={<Security />} iconPosition="start" />
            <Tab label="Notificações" icon={<Notifications />} iconPosition="start" />
            <Tab label="Horários" icon={<Schedule />} iconPosition="start" />
            <Tab label="Computadores" icon={<Computer />} iconPosition="start" />
          </Tabs>
        </Box>

        <CardContent>
          {/* Tab Geral */}
          <TabPanel value={tabValue} index={0}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <Accordion defaultExpanded>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="h6">Configurações Básicas</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <TextField
                      label="Nome do Sistema"
                      value={generalSettings.systemName}
                      onChange={(e) => setGeneralSettings({...generalSettings, systemName: e.target.value})}
                      fullWidth
                    />
                    <Box sx={{ display: 'flex', gap: 2 }}>
                      <TextField
                        label="Máximo de Horas por Reserva"
                        type="number"
                        value={generalSettings.maxReservationHours}
                        onChange={(e) => setGeneralSettings({...generalSettings, maxReservationHours: parseInt(e.target.value)})}
                        fullWidth
                      />
                      <TextField
                        label="Dias de Antecedência para Reserva"
                        type="number"
                        value={generalSettings.advanceReservationDays}
                        onChange={(e) => setGeneralSettings({...generalSettings, advanceReservationDays: parseInt(e.target.value)})}
                        fullWidth
                      />
                    </Box>
                    <TextField
                      label="Auto Logout (minutos)"
                      type="number"
                      value={generalSettings.autoLogoutMinutes}
                      onChange={(e) => setGeneralSettings({...generalSettings, autoLogoutMinutes: parseInt(e.target.value)})}
                      fullWidth
                    />
                  </Box>
                </AccordionDetails>
              </Accordion>

              <Accordion>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="h6">Controles de Acesso</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={generalSettings.maintenanceMode}
                          onChange={(e) => setGeneralSettings({...generalSettings, maintenanceMode: e.target.checked})}
                        />
                      }
                      label="Modo Manutenção"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={generalSettings.allowGuestAccess}
                          onChange={(e) => setGeneralSettings({...generalSettings, allowGuestAccess: e.target.checked})}
                        />
                      }
                      label="Permitir Acesso de Visitantes"
                    />
                  </Box>
                </AccordionDetails>
              </Accordion>

              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button variant="outlined" onClick={() => handleReset('geral')}>
                  Resetar
                </Button>
                <Button variant="contained" startIcon={<Save />} onClick={() => handleSave('geral')}>
                  Salvar
                </Button>
              </Box>
            </Box>
          </TabPanel>

          {/* Tab Segurança */}
          <TabPanel value={tabValue} index={1}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <Accordion defaultExpanded>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="h6">Políticas de Senha</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <TextField
                      label="Comprimento Mínimo da Senha"
                      type="number"
                      value={securitySettings.passwordMinLength}
                      onChange={(e) => setSecuritySettings({...securitySettings, passwordMinLength: parseInt(e.target.value)})}
                      fullWidth
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={securitySettings.requireSpecialChars}
                          onChange={(e) => setSecuritySettings({...securitySettings, requireSpecialChars: e.target.checked})}
                        />
                      }
                      label="Exigir Caracteres Especiais"
                    />
                  </Box>
                </AccordionDetails>
              </Accordion>

              <Accordion>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="h6">Controles de Sessão</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <TextField
                      label="Timeout de Sessão (minutos)"
                      type="number"
                      value={securitySettings.sessionTimeoutMinutes}
                      onChange={(e) => setSecuritySettings({...securitySettings, sessionTimeoutMinutes: parseInt(e.target.value)})}
                      fullWidth
                    />
                    <TextField
                      label="Máximo de Tentativas de Login"
                      type="number"
                      value={securitySettings.maxLoginAttempts}
                      onChange={(e) => setSecuritySettings({...securitySettings, maxLoginAttempts: parseInt(e.target.value)})}
                      fullWidth
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={securitySettings.enableTwoFactor}
                          onChange={(e) => setSecuritySettings({...securitySettings, enableTwoFactor: e.target.checked})}
                        />
                      }
                      label="Autenticação de Dois Fatores"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={securitySettings.auditLogging}
                          onChange={(e) => setSecuritySettings({...securitySettings, auditLogging: e.target.checked})}
                        />
                      }
                      label="Log de Auditoria"
                    />
                  </Box>
                </AccordionDetails>
              </Accordion>

              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button variant="outlined" onClick={() => handleReset('seguranca')}>
                  Resetar
                </Button>
                <Button variant="contained" startIcon={<Save />} onClick={() => handleSave('seguranca')}>
                  Salvar
                </Button>
              </Box>
            </Box>
          </TabPanel>

          {/* Tab Notificações */}
          <TabPanel value={tabValue} index={2}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <Accordion defaultExpanded>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="h6">Notificações por E-mail</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={notificationSettings.emailNotifications}
                          onChange={(e) => setNotificationSettings({...notificationSettings, emailNotifications: e.target.checked})}
                        />
                      }
                      label="Notificações por E-mail"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={notificationSettings.reservationReminders}
                          onChange={(e) => setNotificationSettings({...notificationSettings, reservationReminders: e.target.checked})}
                        />
                      }
                      label="Lembretes de Reserva"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={notificationSettings.maintenanceAlerts}
                          onChange={(e) => setNotificationSettings({...notificationSettings, maintenanceAlerts: e.target.checked})}
                        />
                      }
                      label="Alertas de Manutenção"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={notificationSettings.adminEmailAlerts}
                          onChange={(e) => setNotificationSettings({...notificationSettings, adminEmailAlerts: e.target.checked})}
                        />
                      }
                      label="Alertas para Administradores"
                    />
                  </Box>
                </AccordionDetails>
              </Accordion>

              <Accordion>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="h6">Configurações de Lembrete</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <TextField
                    label="Lembrete antes da reserva (minutos)"
                    type="number"
                    value={notificationSettings.reminderMinutesBefore}
                    onChange={(e) => setNotificationSettings({...notificationSettings, reminderMinutesBefore: parseInt(e.target.value)})}
                    fullWidth
                  />
                </AccordionDetails>
              </Accordion>

              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button variant="outlined" onClick={() => handleReset('notificacoes')}>
                  Resetar
                </Button>
                <Button variant="contained" startIcon={<Save />} onClick={() => handleSave('notificacoes')}>
                  Salvar
                </Button>
              </Box>
            </Box>
          </TabPanel>

          {/* Tab Horários */}
          <TabPanel value={tabValue} index={3}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <Accordion defaultExpanded>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="h6">Horários de Funcionamento</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Box sx={{ display: 'flex', gap: 2 }}>
                      <TextField
                        label="Horário de Abertura"
                        type="time"
                        value={scheduleSettings.labOpenTime}
                        onChange={(e) => setScheduleSettings({...scheduleSettings, labOpenTime: e.target.value})}
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                      />
                      <TextField
                        label="Horário de Fechamento"
                        type="time"
                        value={scheduleSettings.labCloseTime}
                        onChange={(e) => setScheduleSettings({...scheduleSettings, labCloseTime: e.target.value})}
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                      />
                    </Box>
                    <Box sx={{ display: 'flex', gap: 2 }}>
                      <TextField
                        label="Duração do Slot (minutos)"
                        type="number"
                        value={scheduleSettings.slotDurationMinutes}
                        onChange={(e) => setScheduleSettings({...scheduleSettings, slotDurationMinutes: parseInt(e.target.value)})}
                        fullWidth
                      />
                      <TextField
                        label="Intervalo entre Slots (minutos)"
                        type="number"
                        value={scheduleSettings.breakBetweenSlots}
                        onChange={(e) => setScheduleSettings({...scheduleSettings, breakBetweenSlots: parseInt(e.target.value)})}
                        fullWidth
                      />
                    </Box>
                  </Box>
                </AccordionDetails>
              </Accordion>

              <Accordion>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="h6">Acesso em Dias Especiais</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={scheduleSettings.weekendAccess}
                          onChange={(e) => setScheduleSettings({...scheduleSettings, weekendAccess: e.target.checked})}
                        />
                      }
                      label="Acesso nos Finais de Semana"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={scheduleSettings.holidayAccess}
                          onChange={(e) => setScheduleSettings({...scheduleSettings, holidayAccess: e.target.checked})}
                        />
                      }
                      label="Acesso em Feriados"
                    />
                  </Box>
                </AccordionDetails>
              </Accordion>

              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button variant="outlined" onClick={() => handleReset('horarios')}>
                  Resetar
                </Button>
                <Button variant="contained" startIcon={<Save />} onClick={() => handleSave('horarios')}>
                  Salvar
                </Button>
              </Box>
            </Box>
          </TabPanel>

          {/* Tab Computadores */}
          <TabPanel value={tabValue} index={4}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <Accordion defaultExpanded>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="h6">Manutenção Automática</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <TextField
                      label="Intervalo de Manutenção (dias)"
                      type="number"
                      value={computerSettings.defaultMaintenanceInterval}
                      onChange={(e) => setComputerSettings({...computerSettings, defaultMaintenanceInterval: parseInt(e.target.value)})}
                      fullWidth
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={computerSettings.autoShutdownEnabled}
                          onChange={(e) => setComputerSettings({...computerSettings, autoShutdownEnabled: e.target.checked})}
                        />
                      }
                      label="Desligamento Automático"
                    />
                    <TextField
                      label="Horário de Desligamento"
                      type="time"
                      value={computerSettings.shutdownTime}
                      onChange={(e) => setComputerSettings({...computerSettings, shutdownTime: e.target.value})}
                      fullWidth
                      InputLabelProps={{ shrink: true }}
                      disabled={!computerSettings.autoShutdownEnabled}
                    />
                  </Box>
                </AccordionDetails>
              </Accordion>

              <Accordion>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="h6">Atualizações e Backup</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <FormControl fullWidth>
                      <InputLabel>Frequência de Atualizações</InputLabel>
                      <Select
                        value={computerSettings.softwareUpdateSchedule}
                        label="Frequência de Atualizações"
                        onChange={(e) => setComputerSettings({...computerSettings, softwareUpdateSchedule: e.target.value})}
                      >
                        <MenuItem value="daily">Diário</MenuItem>
                        <MenuItem value="weekly">Semanal</MenuItem>
                        <MenuItem value="monthly">Mensal</MenuItem>
                        <MenuItem value="manual">Manual</MenuItem>
                      </Select>
                    </FormControl>
                    <FormControl fullWidth>
                      <InputLabel>Frequência de Backup</InputLabel>
                      <Select
                        value={computerSettings.backupFrequency}
                        label="Frequência de Backup"
                        onChange={(e) => setComputerSettings({...computerSettings, backupFrequency: e.target.value})}
                      >
                        <MenuItem value="hourly">A cada hora</MenuItem>
                        <MenuItem value="daily">Diário</MenuItem>
                        <MenuItem value="weekly">Semanal</MenuItem>
                      </Select>
                    </FormControl>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={computerSettings.diskCleanupEnabled}
                          onChange={(e) => setComputerSettings({...computerSettings, diskCleanupEnabled: e.target.checked})}
                        />
                      }
                      label="Limpeza Automática de Disco"
                    />
                  </Box>
                </AccordionDetails>
              </Accordion>

              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button variant="outlined" onClick={() => handleReset('computadores')}>
                  Resetar
                </Button>
                <Button variant="contained" startIcon={<Save />} onClick={() => handleSave('computadores')}>
                  Salvar
                </Button>
              </Box>
            </Box>
          </TabPanel>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ConfigurationsManagement;
