import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  Link,
  InputAdornment,
  IconButton,
  Divider,
  CircularProgress
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
  Person,
  LocalHospital,
  Computer
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login: React.FC = () => {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleInputChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password) {
      setError('Email e senha são obrigatórios');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      // Login como usuário comum (não admin)
      await signIn(formData.email, formData.password, false);
      
      // Redirecionar para área do usuário
      navigate('/dashboard');
      
    } catch (err: any) {
      setError(err.message || 'Credenciais inválidas');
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
      <Card sx={{ maxWidth: 450, width: '100%', boxShadow: '0 20px 40px rgba(0,0,0,0.1)' }}>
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
              <Person sx={{ fontSize: 40, color: '#FFFFFF' }} />
            </Box>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
              Login de Usuário
            </Typography>
            <Typography variant="body2" sx={{ color: '#666' }}>
              MedLab Scheduler - Acesse sua conta
            </Typography>
          </Box>

          {/* Error Alert */}
          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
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

              {/* Senha */}
              <TextField
                fullWidth
                type={showPassword ? 'text' : 'password'}
                label="Senha"
                value={formData.password}
                onChange={handleInputChange('password')}
                InputProps={{
                  startAdornment: <Lock sx={{ color: '#0066CC', mr: 1 }} />,
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  )
                }}
                placeholder="Digite sua senha"
                required
              />

              {/* Botão de Login */}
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
                  'Entrar'
                )}
              </Button>
            </Box>
          </form>

          <Divider sx={{ my: 3 }} />

          {/* Links de Navegação */}
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2" sx={{ color: '#666', mb: 2 }}>
              Não tem uma conta?
            </Typography>
            <Link
              component="button"
              variant="body2"
              onClick={() => navigate('/register')}
              sx={{
                color: '#0066CC',
                textDecoration: 'none',
                fontWeight: 600,
                display: 'block',
                mb: 2,
                '&:hover': {
                  textDecoration: 'underline'
                }
              }}
            >
              Criar Nova Conta
            </Link>
            
            <Typography variant="body2" sx={{ color: '#666', mb: 1 }}>
              É administrador?
            </Typography>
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
              Acesso Administrativo
            </Link>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Login;
