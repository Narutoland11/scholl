import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Avatar,
  IconButton,
  Divider,
  Alert,
  Grid,
  Paper,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon
} from '@mui/material';
import {
  Edit,
  Save,
  Cancel,
  PhotoCamera,
  Person,
  Email,
  Phone,
  School,
  Badge,
  Security,
  History,
  Settings
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';

const UserProfile: React.FC = () => {
  const { currentUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  
  const [profileData, setProfileData] = useState({
    name: (currentUser as any)?.displayName || '',
    email: currentUser?.email || '',
    phone: '',
    course: '',
    studentId: '',
    year: ''
  });

  const handleSave = async () => {
    setLoading(true);
    try {
      // Aqui você implementaria a lógica para salvar no Firebase
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulação
      setSuccess(true);
      setEditing(false);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error('Erro ao salvar perfil:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setEditing(false);
    // Resetar dados para valores originais
    setProfileData({
      name: (currentUser as any)?.displayName || '',
      email: currentUser?.email || '',
      phone: '',
      course: '',
      studentId: '',
      year: ''
    });
  };

  const userStats = [
    { label: 'Total de Reservas', value: '24', icon: <History /> },
    { label: 'Sessões Completadas', value: '20', icon: <Badge /> },
    { label: 'Tempo Médio', value: '2h 15min', icon: <Settings /> }
  ];

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', p: 3 }}>
      {/* Header do Perfil */}
      <Paper elevation={3} sx={{ borderRadius: '20px', mb: 3, overflow: 'hidden' }}>
        <Box sx={{ 
          background: 'linear-gradient(45deg, #0066CC, #00E5FF)', 
          color: 'white', 
          p: 4,
          textAlign: 'center'
        }}>
          <Box sx={{ position: 'relative', display: 'inline-block', mb: 2 }}>
            <Avatar 
              sx={{ 
                width: 100, 
                height: 100, 
                bgcolor: 'rgba(255,255,255,0.2)',
                fontSize: '2rem'
              }}
              src={currentUser?.photoURL}
            >
              {profileData.name.charAt(0).toUpperCase()}
            </Avatar>
            <IconButton
              sx={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                bgcolor: 'rgba(255,255,255,0.9)',
                '&:hover': { bgcolor: 'white' }
              }}
              size="small"
            >
              <PhotoCamera fontSize="small" />
            </IconButton>
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            {profileData.name || 'Usuário'}
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.9 }}>
            {profileData.email}
          </Typography>
        </Box>
      </Paper>

      {success && (
        <Alert severity="success" sx={{ mb: 3, borderRadius: '12px' }}>
          Perfil atualizado com sucesso!
        </Alert>
      )}

      <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
        {/* Informações Pessoais */}
        <Box sx={{ flex: 2 }}>
          <Card elevation={3} sx={{ borderRadius: '16px' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  👤 Informações Pessoais
                </Typography>
                {!editing ? (
                  <Button
                    startIcon={<Edit />}
                    onClick={() => setEditing(true)}
                    variant="outlined"
                    sx={{ borderRadius: '20px' }}
                  >
                    Editar
                  </Button>
                ) : (
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      startIcon={<Save />}
                      onClick={handleSave}
                      variant="contained"
                      disabled={loading}
                      sx={{ borderRadius: '20px' }}
                    >
                      Salvar
                    </Button>
                    <Button
                      startIcon={<Cancel />}
                      onClick={handleCancel}
                      variant="outlined"
                      sx={{ borderRadius: '20px' }}
                    >
                      Cancelar
                    </Button>
                  </Box>
                )}
              </Box>

              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 3 }}>
                <TextField
                  fullWidth
                  label="Nome Completo"
                  value={profileData.name}
                  onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                  disabled={!editing}
                  InputProps={{
                    startAdornment: <Person sx={{ mr: 1, color: '#0066CC' }} />
                  }}
                />
                <TextField
                  fullWidth
                  label="Email"
                  value={profileData.email}
                  disabled={true} // Email não pode ser editado
                  InputProps={{
                    startAdornment: <Email sx={{ mr: 1, color: '#0066CC' }} />
                  }}
                />
                <TextField
                  fullWidth
                  label="Telefone"
                  value={profileData.phone}
                  onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                  disabled={!editing}
                  InputProps={{
                    startAdornment: <Phone sx={{ mr: 1, color: '#0066CC' }} />
                  }}
                />
                <TextField
                  fullWidth
                  label="Curso"
                  value={profileData.course}
                  onChange={(e) => setProfileData({ ...profileData, course: e.target.value })}
                  disabled={!editing}
                  InputProps={{
                    startAdornment: <School sx={{ mr: 1, color: '#0066CC' }} />
                  }}
                />
                <TextField
                  fullWidth
                  label="Matrícula"
                  value={profileData.studentId}
                  onChange={(e) => setProfileData({ ...profileData, studentId: e.target.value })}
                  disabled={!editing}
                />
                <TextField
                  fullWidth
                  label="Ano/Período"
                  value={profileData.year}
                  onChange={(e) => setProfileData({ ...profileData, year: e.target.value })}
                  disabled={!editing}
                />
              </Box>
            </CardContent>
          </Card>
        </Box>

        {/* Estatísticas do Usuário */}
        <Box sx={{ flex: 1 }}>
          <Card elevation={3} sx={{ borderRadius: '16px' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                📊 Suas Estatísticas
              </Typography>
              <List sx={{ p: 0 }}>
                {userStats.map((stat, index) => (
                  <React.Fragment key={index}>
                    <ListItem sx={{ px: 0, py: 2 }}>
                      <ListItemIcon sx={{ minWidth: 40 }}>
                        <Box sx={{ 
                          p: 1, 
                          borderRadius: '8px', 
                          bgcolor: '#0066CC20',
                          color: '#0066CC'
                        }}>
                          {stat.icon}
                        </Box>
                      </ListItemIcon>
                      <ListItemText
                        primary={stat.label}
                        secondary={stat.value}
                        primaryTypographyProps={{ fontSize: '0.9rem' }}
                        secondaryTypographyProps={{ 
                          fontSize: '1.2rem', 
                          fontWeight: 600,
                          color: '#333'
                        }}
                      />
                    </ListItem>
                    {index < userStats.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </CardContent>
          </Card>

          {/* Status da Conta */}
          <Card elevation={3} sx={{ borderRadius: '16px', mt: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                🔒 Status da Conta
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Chip
                  icon={<Security />}
                  label="Conta Verificada"
                  color="success"
                  variant="outlined"
                />
                <Chip
                  icon={<Badge />}
                  label="Usuário Ativo"
                  color="primary"
                  variant="outlined"
                />
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  );
};

export default UserProfile;
