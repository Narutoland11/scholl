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
  CircularProgress,
  Divider
} from '@mui/material';
import {
  AdminPanelSettings,
  Email,
  Lock,
  Security
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const AdminLogin: React.FC = () => {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  // Emails de administrador autorizados
  const adminEmails = [
    'admin@medlab.com',
    'supervisor@medlab.com', 
    'gerente@medlab.com',
    'hinoriocumica11@gmail.com',
    'narutoland11@gmail.com'
  ];

  const handleInputChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const isAdminEmail = (email: string) => {
    return adminEmails.includes(email);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password) {
      setError('Email e senha são obrigatórios');
      return;
    }

    // Verificar se o email é de admin autorizado
    if (!isAdminEmail(formData.email)) {
      setError('Este email não tem privilégios de administrador');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      // Fazer login com Firebase Authentication
      await signIn(formData.email, formData.password, true); // true indica login admin
      
      // Redirecionar para área administrativa
      navigate('/admin/dashboard');

    } catch (err: any) {
      console.error('Admin login error:', err);
      if (err.code === 'auth/user-not-found') {
        setError('Usuário não encontrado. Verifique o email.');
      } else if (err.code === 'auth/wrong-password') {
        setError('Senha incorreta. Tente novamente.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Email inválido. Verifique o formato.');
      } else {
        setError('Erro ao fazer login. Verifique suas credenciais.');
      }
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
        background: 'linear-gradient(135deg, #FF6B35 0%, #F7931E 100%)',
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
              background: 'linear-gradient(135deg, #FF6B35, #F7931E)',
              mb: 2
            }}>
              <AdminPanelSettings sx={{ fontSize: 40, color: '#FFFFFF' }} />
            </Box>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 1, color: '#FF6B35' }}>
              Acesso Administrativo
            </Typography>
            <Typography variant="body2" sx={{ color: '#666' }}>
              MedLab Scheduler - Painel Admin
            </Typography>
          </Box>

          {/* Alert de Credenciais */}
          <Alert severity="info" sx={{ mb: 3 }}>
            <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
              Credenciais de Administrador:
            </Typography>
            <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
              • narutoland11@gmail.com (Sua conta)<br/>
              • hinoriocumica11@gmail.com<br/>
              • admin@medlab.com<br/>
              Use a senha configurada no Firebase Authentication
            </Typography>
          </Alert>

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
                label="Email Administrativo"
                value={formData.email}
                onChange={handleInputChange('email')}
                InputProps={{
                  startAdornment: <Email sx={{ color: '#FF6B35', mr: 1 }} />
                }}
                placeholder="admin@medlab.com"
                required
              />

              {/* Senha */}
              <TextField
                fullWidth
                type="password"
                label="Senha Administrativa"
                value={formData.password}
                onChange={handleInputChange('password')}
                InputProps={{
                  startAdornment: <Lock sx={{ color: '#FF6B35', mr: 1 }} />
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
                  background: 'linear-gradient(135deg, #FF6B35, #F7931E)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #E55A2B, #DE831A)',
                  }
                }}
              >
                {loading ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  <>
                    <Security sx={{ mr: 1 }} />
                    Entrar como Admin
                  </>
                )}
              </Button>
            </Box>
          </form>

          <Divider sx={{ my: 3 }} />

          {/* Links de Navegação */}
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2" sx={{ color: '#666', mb: 2 }}>
              Não é administrador?
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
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
                Login Usuário
              </Link>
              <Typography variant="body2" sx={{ color: '#666' }}>•</Typography>
              <Link
                component="button"
                variant="body2"
                onClick={() => navigate('/register')}
                sx={{
                  color: '#0066CC',
                  textDecoration: 'none',
                  fontWeight: 600,
                  '&:hover': {
                    textDecoration: 'underline'
                  }
                }}
              >
                Criar Conta
              </Link>
            </Box>
          </Box>

          {/* Informações de Segurança */}
          <Box sx={{ 
            mt: 3, 
            p: 2, 
            bgcolor: '#FFF3E0', 
            borderRadius: 2,
            border: '1px solid #FFE0B2'
          }}>
            <Typography variant="body2" sx={{ color: '#E65100', fontSize: '0.8rem', textAlign: 'center' }}>
              <Security sx={{ fontSize: 16, mr: 1, verticalAlign: 'middle' }} />
              Área restrita para administradores autorizados
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default AdminLogin;
