import React, { useState, useEffect } from 'react';
import { useComputers } from '../../hooks/useComputers';
import { useReservations } from '../../hooks/useReservations';
import { useAuth } from '../../contexts/AuthContext';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Stepper,
  Step,
  StepLabel
} from '@mui/material';
import {
  Computer,
  Schedule,
  CheckCircle,
  Close,
  AccessTime,
  Person
} from '@mui/icons-material';

interface QuickReservationProps {
  open: boolean;
  onClose: () => void;
}

const QuickReservation: React.FC<QuickReservationProps> = ({ open, onClose }) => {
  const { currentUser } = useAuth();
  const { computers, loadAvailableComputers } = useComputers();
  const { createReservation, checkAvailability } = useReservations();
  
  const [activeStep, setActiveStep] = useState(0);
  const [selectedComputer, setSelectedComputer] = useState<number | null>(null);
  const [selectedTime, setSelectedTime] = useState('');
  const [duration, setDuration] = useState('');
  const [purpose, setPurpose] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const steps = ['Escolher Computador', 'Selecionar Horário', 'Confirmar Reserva'];

  // Carregar computadores disponíveis quando o diálogo abrir
  useEffect(() => {
    if (open) {
      loadAvailableComputers();
      setError(null);
    }
  }, [open, loadAvailableComputers]);

  const availableComputers = computers.map(computer => ({
    number: computer.number,
    specs: `${computer.specifications.cpu}, ${computer.specifications.ram}`,
    software: computer.specifications.software,
    status: computer.status
  }));

  const timeSlots = [
    '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'
  ];

  const durations = [
    { value: '1', label: '1 hora' },
    { value: '2', label: '2 horas' },
    { value: '3', label: '3 horas' },
    { value: '4', label: '4 horas' }
  ];

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleConfirm = async () => {
    if (!currentUser || !selectedComputer || !selectedTime || !duration) {
      setError('Dados incompletos para criar a reserva');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Calcular horário de fim
      const [startHour, startMin] = selectedTime.split(':').map(Number);
      const durationHours = parseInt(duration);
      const endHour = startHour + durationHours;
      const endTime = `${endHour.toString().padStart(2, '0')}:${startMin.toString().padStart(2, '0')}`;

      // Verificar disponibilidade antes de criar
      const isAvailable = await checkAvailability(
        selectedComputer,
        new Date(), // Hoje
        selectedTime,
        endTime
      );

      if (!isAvailable) {
        setError('Computador não está disponível neste horário');
        return;
      }

      // Criar a reserva
      await createReservation({
        computerNumber: selectedComputer,
        date: new Date(),
        startTime: selectedTime,
        endTime: endTime,
        purpose: purpose || 'Uso geral',
        status: 'pending'
      });

      // Resetar formulário e fechar
      handleReset();
      onClose();
      
      // Mostrar mensagem de sucesso (você pode implementar um toast/snackbar)
      console.log('Reserva criada com sucesso!');
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar reserva');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setActiveStep(0);
    setSelectedComputer(null);
    setSelectedTime('');
    setDuration('');
    setPurpose('');
    setError(null);
  };

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Box>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
              Escolha um computador disponível:
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              {availableComputers.map((computer) => (
                <Box key={computer.number} sx={{ flex: '1 1 300px', minWidth: '300px' }}>
                  <Card 
                    sx={{ 
                      cursor: 'pointer',
                      border: selectedComputer === computer.number ? '2px solid #0066CC' : '1px solid #e0e0e0',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        boxShadow: 3,
                        transform: 'translateY(-2px)'
                      }
                    }}
                    onClick={() => setSelectedComputer(computer.number)}
                  >
                    <CardContent sx={{ p: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Computer sx={{ color: '#0066CC', mr: 1 }} />
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                          Computador #{computer.number}
                        </Typography>
                        {selectedComputer === computer.number && (
                          <CheckCircle sx={{ color: '#4CAF50', ml: 'auto' }} />
                        )}
                      </Box>
                      <Typography variant="body2" sx={{ color: '#666', mb: 1 }}>
                        {computer.specs}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                        {computer.software.map((soft) => (
                          <Chip 
                            key={soft}
                            label={soft} 
                            size="small" 
                            sx={{ fontSize: '0.7rem', bgcolor: '#f5f5f5' }}
                          />
                        ))}
                      </Box>
                    </CardContent>
                  </Card>
                </Box>
              ))}
            </Box>
          </Box>
        );

      case 1:
        return (
          <Box>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
              Selecione o horário e duração:
            </Typography>
            <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
              <Box sx={{ flex: '1 1 300px', minWidth: '300px' }}>
                <FormControl fullWidth>
                  <InputLabel>Horário de Início</InputLabel>
                  <Select
                    value={selectedTime}
                    label="Horário de Início"
                    onChange={(e) => setSelectedTime(e.target.value)}
                  >
                    {timeSlots.map((time) => (
                      <MenuItem key={time} value={time}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <AccessTime sx={{ mr: 1, fontSize: 18 }} />
                          {time}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
              <Box sx={{ flex: '1 1 300px', minWidth: '300px' }}>
                <FormControl fullWidth>
                  <InputLabel>Duração</InputLabel>
                  <Select
                    value={duration}
                    label="Duração"
                    onChange={(e) => setDuration(e.target.value)}
                  >
                    {durations.map((dur) => (
                      <MenuItem key={dur.value} value={dur.value}>
                        {dur.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
              <Box sx={{ width: '100%' }}>
                <TextField
                  fullWidth
                  label="Finalidade da reserva"
                  multiline
                  rows={3}
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="Ex: Análise estatística, Pesquisa bibliográfica, etc."
                />
              </Box>
            </Box>
          </Box>
        );

      case 2:
        return (
          <Box>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
              Confirme os detalhes da sua reserva:
            </Typography>
            <Card sx={{ bgcolor: '#f8f9fa' }}>
              <CardContent>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  <Box sx={{ flex: '1 1 250px', minWidth: '250px' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Computer sx={{ color: '#0066CC', mr: 1 }} />
                      <Typography variant="body1">
                        <strong>Computador #{selectedComputer}</strong>
                      </Typography>
                    </Box>
                  </Box>
                  <Box sx={{ flex: '1 1 250px', minWidth: '250px' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Schedule sx={{ color: '#4CAF50', mr: 1 }} />
                      <Typography variant="body1">
                        <strong>{selectedTime} - {duration}h</strong>
                      </Typography>
                    </Box>
                  </Box>
                  <Box sx={{ width: '100%' }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
                      <Person sx={{ color: '#FF9800', mr: 1, mt: 0.5 }} />
                      <Box>
                        <Typography variant="body2" sx={{ color: '#666', mb: 0.5 }}>
                          Finalidade:
                        </Typography>
                        <Typography variant="body1">
                          {purpose || 'Não especificada'}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Box>
        );

      default:
        return null;
    }
  };

  const isStepComplete = (step: number) => {
    switch (step) {
      case 0:
        return selectedComputer !== null;
      case 1:
        return selectedTime !== '' && duration !== '';
      case 2:
        return true;
      default:
        return false;
    }
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="md" 
      fullWidth
      PaperProps={{
        sx: { borderRadius: '16px' }
      }}
    >
      <DialogTitle sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        pb: 1
      }}>
        <Typography variant="h5" sx={{ fontWeight: 600 }}>
          Nova Reserva
        </Typography>
        <IconButton onClick={onClose}>
          <Close />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ px: 3, py: 2 }}>
        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {renderStepContent(activeStep)}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button 
          onClick={handleBack} 
          disabled={activeStep === 0}
          sx={{ mr: 1 }}
        >
          Voltar
        </Button>
        <Box sx={{ flex: '1 1 auto' }} />
        {activeStep === steps.length - 1 ? (
          <Button 
            variant="contained" 
            onClick={handleConfirm}
            disabled={!isStepComplete(activeStep)}
            sx={{ 
              background: 'linear-gradient(45deg, #0066CC, #00E5FF)',
              px: 3
            }}
          >
            Confirmar Reserva
          </Button>
        ) : (
          <Button 
            variant="contained" 
            onClick={handleNext}
            disabled={!isStepComplete(activeStep)}
            sx={{ 
              background: 'linear-gradient(45deg, #0066CC, #00E5FF)',
              px: 3
            }}
          >
            Próximo
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default QuickReservation;
