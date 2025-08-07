import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Chip,
  IconButton,
  ImageList,
  ImageListItem,
  ImageListItemBar,
  CircularProgress
} from '@mui/material';
import {
  ReportProblem,
  PhotoCamera,
  Delete,
  Send,
  Computer,
  CheckCircle
} from '@mui/icons-material';
import CloudinaryUpload from '../common/CloudinaryUpload';
import { useAuth } from '../../contexts/AuthContext';
import { useUserIssues } from '../../hooks/useIssues';

const ReportIssue: React.FC = () => {
  const { currentUser } = useAuth();
  const { createUserIssue, loading } = useUserIssues();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    computerNumber: '',
    priority: 'medium' as 'low' | 'medium' | 'high' | 'critical',
    type: 'other' as 'hardware' | 'software' | 'network' | 'other'
  });
  const [photos, setPhotos] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handlePhotoUpload = (url: string) => {
    setPhotos(prev => [...prev, url]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.description) {
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await createUserIssue({
        title: formData.title,
        description: formData.description,
        type: formData.type as 'hardware' | 'software' | 'network' | 'other',
        priority: formData.priority as 'low' | 'medium' | 'high' | 'critical',
        status: 'open',
        computerNumber: formData.computerNumber ? parseInt(formData.computerNumber) : undefined,
        photos: photos
      });
      
      setSuccess(true);
      setFormData({
        title: '',
        description: '',
        computerNumber: '',
        priority: 'medium',
        type: 'other'
      });
      setPhotos([]);

      setTimeout(() => setSuccess(false), 5000);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao reportar problema');
    } finally {
      setSubmitting(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return '#4CAF50';
      case 'medium': return '#FF9800';
      case 'high': return '#F44336';
      case 'critical': return '#9C27B0';
      default: return '#FF9800';
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <ReportProblem sx={{ color: '#FF9800', mr: 2, fontSize: 32 }} />
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            Reportar Problema
          </Typography>
        </Box>
        <Typography variant="body1" sx={{ color: '#B0BEC5' }}>
          Relate problemas técnicos nos computadores ou equipamentos da sala
        </Typography>
      </Box>

      {success && (
        <Alert severity="success" sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CheckCircle />
            <Typography>
              Problema reportado com sucesso! Nossa equipe técnica foi notificada.
            </Typography>
          </Box>
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Card>
        <CardContent sx={{ p: 4 }}>
          <form onSubmit={handleSubmit}>
            {/* Título do Problema */}
            <TextField
              fullWidth
              label="Título do Problema"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              required
              sx={{
                mb: 3,
                '& .MuiOutlinedInput-root': {
                  borderRadius: '12px',
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#FF9800',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#FF9800',
                  },
                },
              }}
              placeholder="Ex: Computador não liga, impressora com defeito..."
            />

            {/* Número do Computador, Tipo e Prioridade */}
            <Box sx={{ display: 'flex', gap: 3, mb: 3, flexWrap: 'wrap' }}>
              <TextField
                label="Número do Computador"
                value={formData.computerNumber}
                onChange={(e) => handleInputChange('computerNumber', e.target.value)}
                type="number"
                sx={{
                  flex: '1 1 200px',
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '12px',
                  },
                }}
                placeholder="Ex: 15"
                InputProps={{
                  startAdornment: <Computer sx={{ color: '#B0BEC5', mr: 1 }} />
                }}
              />

              <FormControl sx={{ flex: '1 1 200px' }}>
                <InputLabel>Tipo do Problema</InputLabel>
                <Select
                  value={formData.type}
                  label="Tipo do Problema"
                  onChange={(e) => handleInputChange('type', e.target.value)}
                  sx={{
                    borderRadius: '12px',
                  }}
                >
                  <MenuItem value="hardware">Hardware</MenuItem>
                  <MenuItem value="software">Software</MenuItem>
                  <MenuItem value="network">Rede</MenuItem>
                  <MenuItem value="other">Outro</MenuItem>
                </Select>
              </FormControl>

              <FormControl sx={{ flex: '1 1 200px' }}>
                <InputLabel>Prioridade</InputLabel>
                <Select
                  value={formData.priority}
                  label="Prioridade"
                  onChange={(e) => handleInputChange('priority', e.target.value)}
                  sx={{
                    borderRadius: '12px',
                  }}
                >
                  <MenuItem value="low">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Chip
                        size="small"
                        label="Baixa"
                        sx={{
                          background: getPriorityColor('low'),
                          color: '#FFFFFF',
                          fontSize: '0.75rem'
                        }}
                      />
                    </Box>
                  </MenuItem>
                  <MenuItem value="medium">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Chip
                        size="small"
                        label="Média"
                        sx={{
                          background: getPriorityColor('medium'),
                          color: '#FFFFFF',
                          fontSize: '0.75rem'
                        }}
                      />
                    </Box>
                  </MenuItem>
                  <MenuItem value="high">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Chip
                        size="small"
                        label="Alta"
                        sx={{
                          background: getPriorityColor('high'),
                          color: '#FFFFFF',
                          fontSize: '0.75rem'
                        }}
                      />
                    </Box>
                  </MenuItem>
                  <MenuItem value="critical">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Chip
                        size="small"
                        label="Crítica"
                        sx={{
                          background: getPriorityColor('critical'),
                          color: '#FFFFFF',
                          fontSize: '0.75rem'
                        }}
                      />
                    </Box>
                  </MenuItem>
                </Select>
              </FormControl>
            </Box>

            {/* Descrição */}
            <TextField
              fullWidth
              label="Descrição Detalhada"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              required
              multiline
              rows={4}
              sx={{
                mb: 4,
                '& .MuiOutlinedInput-root': {
                  borderRadius: '12px',
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#FF9800',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#FF9800',
                  },
                },
              }}
              placeholder="Descreva o problema em detalhes: o que aconteceu, quando começou, mensagens de erro, etc."
            />

            {/* Upload de Fotos */}
            <Box sx={{ mb: 4 }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                Fotos do Problema (Opcional)
              </Typography>
              <CloudinaryUpload
                onUploadSuccess={handlePhotoUpload}
                maxFiles={3}
                folder="medlab-issues"
              />
            </Box>

            {/* Botão de Envio */}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
              <Button
                type="button"
                variant="outlined"
                onClick={() => {
                  setFormData({
                    title: '',
                    description: '',
                    computerNumber: '',
                    priority: 'medium',
                    type: 'other'
                  });
                  setPhotos([]);
                }}
                sx={{
                  borderColor: '#B0BEC5',
                  color: '#B0BEC5',
                  borderRadius: '12px',
                  px: 3
                }}
              >
                Limpar
              </Button>
              <Button
                type="submit"
                variant="contained"
                size="large"
                startIcon={submitting ? <CircularProgress size={20} color="inherit" /> : <Send />}
                disabled={submitting || loading || !formData.title || !formData.description}
                sx={{ 
                  borderRadius: '25px',
                  px: 4,
                  py: 1.5,
                  background: 'linear-gradient(45deg, #0066CC, #00E5FF)',
                  '&:hover': {
                    background: 'linear-gradient(45deg, #0052A3, #00BCD4)'
                  }
                }}
              >
                {submitting ? 'Enviando...' : 'Reportar Problema'}
              </Button>
            </Box>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ReportIssue;
