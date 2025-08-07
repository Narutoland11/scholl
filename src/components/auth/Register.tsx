import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Link,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Divider
} from '@mui/material';
import {
  PersonAdd,
  Email,
  Lock,
  Person,
  School,
  Phone
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const Register: React.FC = () => {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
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
    'Outros'
  ];

  const handleInputChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const handleSelectChange = (field: string) => (event: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('Nome é obrigatório');
      return false;
    }
    if (!formData.email.trim()) {
      setError('Email é obrigatório');
      return false;
    }
    if (formData.password.length < 6) {
      setError('Senha deve ter pelo menos 6 caracteres');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Senhas não conferem');
      return false;
    }
    if (!formData.department) {
      setError('Departamento é obrigatório');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      setLoading(true);
      setError('');
      
      await signUp(formData.email, formData.password, {
        name: formData.name,
        department: formData.department,
        phone: formData.phone,
        role: 'user' // Usuários comuns sempre têm role 'user'
      });

      setSuccess('Conta criada com sucesso! Redirecionando...');
      
      // Redirecionar para área do usuário após 2 segundos
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);

    } catch (err: any) {
      setError(err.message || 'Erro ao criar conta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0066CC 0%, #00E5FF 100%)',
        p: 2
      }}
    >
      <Card sx={{ maxWidth: 500, width: '100%', boxShadow: '0 20px 40px rgba(0,0,0,0.1)' }}>
        <CardContent sx={{ p: 4 }}>
          {/* Header */}
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Box sx={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #0066CC, #00E5FF)',
              mb: 2
            }}>
              <PersonAdd sx={{ fontSize: 40, color: '#FFFFFF' }} />
            </Box>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
              Criar Conta
            </Typography>
            <Typography variant="body2" sx={{ color: '#666' }}>
              MedLab Scheduler - Sistema de Reservas
            </Typography>
          </Box>

          {/* Alerts */}
          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}
          {success && (
            <Alert severity="success" sx={{ mb: 3 }}>
              {success}
            </Alert>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {/* Nome Completo */}
              <TextField
                fullWidth
                label="Nome Completo"
                value={formData.name}
                onChange={handleInputChange('name')}
                InputProps={{
                  startAdornment: <Person sx={{ color: '#0066CC', mr: 1 }} />
                }}
                placeholder="Ex: João Silva"
                required
              />

              {/* Email */}
              <TextField
                fullWidth
                type="email"
                label="Email"
                value={formData.email}
                onChange={handleInputChange('email')}
                InputProps={{
                  startAdornment: <Email sx={{ color: '#0066CC', mr: 1 }} />
                }}
                placeholder="seu.email@exemplo.com"
                required
              />

              {/* Departamento */}
              <FormControl fullWidth required>
                <InputLabel>Departamento</InputLabel>
                <Select
                  value={formData.department}
                  label="Departamento"
                  onChange={handleSelectChange('department')}
                  startAdornment={<School sx={{ color: '#0066CC', mr: 1 }} />}
                >
                  {departments.map((dept) => (
                    <MenuItem key={dept} value={dept}>
                      {dept}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Telefone (Opcional) */}
              <TextField
                fullWidth
                label="Telefone (Opcional)"
                value={formData.phone}
                onChange={handleInputChange('phone')}
                InputProps={{
                  startAdornment: <Phone sx={{ color: '#0066CC', mr: 1 }} />
                }}
                placeholder="(11) 99999-9999"
              />

              {/* Senha */}
              <TextField
                fullWidth
                type="password"
                label="Senha"
                value={formData.password}
                onChange={handleInputChange('password')}
                InputProps={{
                  startAdornment: <Lock sx={{ color: '#0066CC', mr: 1 }} />
                }}
                placeholder="Mínimo 6 caracteres"
                required
              />

              {/* Confirmar Senha */}
              <TextField
                fullWidth
                type="password"
                label="Confirmar Senha"
                value={formData.confirmPassword}
                onChange={handleInputChange('confirmPassword')}
                InputProps={{
                  startAdornment: <Lock sx={{ color: '#0066CC', mr: 1 }} />
                }}
                placeholder="Digite a senha novamente"
                required
              />

              {/* Botão de Registro */}
              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={loading}
                sx={{
                  mt: 2,
                  py: 1.5,
                  background: 'linear-gradient(135deg, #0066CC, #00E5FF)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #0052A3, #00B8CC)',
                  }
                }}
              >
                {loading ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  'Criar Conta'
                )}
              </Button>
            </Box>
          </form>

          <Divider sx={{ my: 3 }} />

          {/* Link para Login */}
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2" sx={{ color: '#666' }}>
              Já tem uma conta?{' '}
              <Link
                component="button"
                variant="body2"
                onClick={() => navigate('/login')}
                sx={{
                  color: '#0066CC',
                  textDecoration: 'none',
                  fontWeight: 600,
                  '&:hover': {
                    textDecoration: 'underline'
                  }
                }}
              >
                Fazer Login
              </Link>
            </Typography>
          </Box>

          {/* Link para Admin */}
          <Box sx={{ textAlign: 'center', mt: 2 }}>
            <Typography variant="body2" sx={{ color: '#666' }}>
              É administrador?{' '}
              <Link
                component="button"
                variant="body2"
                onClick={() => navigate('/admin/login')}
                sx={{
                  color: '#FF9800',
                  textDecoration: 'none',
                  fontWeight: 600,
                  '&:hover': {
                    textDecoration: 'underline'
                  }
                }}
              >
                Acesso Admin
              </Link>
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Register;
