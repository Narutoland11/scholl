import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  CircularProgress,
  Alert,
  Tabs,
  Tab
} from '@mui/material';
import {
  Assessment,
  Download,
  DateRange,
  TrendingUp,
  Computer,
  Person,
  Schedule,
  BugReport,
  BarChart,
  PieChart
} from '@mui/icons-material';
import { ReportService, ReportData } from '../../services/reportService';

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

const ReportsManagement: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [issuesReport, setIssuesReport] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [filters, setFilters] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 dias atrás
    endDate: new Date().toISOString().split('T')[0],
    reportType: 'usage'
  });

  const handleGenerateReport = async () => {
    setLoading(true);
    setError(null);

    try {
      const startDate = new Date(filters.startDate);
      const endDate = new Date(filters.endDate);

      if (filters.reportType === 'usage') {
        const data = await ReportService.generateUsageReport(startDate, endDate);
        setReportData(data);
      } else if (filters.reportType === 'issues') {
        const data = await ReportService.generateIssuesReport(startDate, endDate);
        setIssuesReport(data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao gerar relatório');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (!reportData) return;

    const csvContent = ReportService.exportToCSV(reportData);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `relatorio-uso-${filters.startDate}-${filters.endDate}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderUsageReport = () => {
    if (!reportData) return null;

    return (
      <Box>
        {/* Resumo Geral */}
        <Box sx={{ 
          display: 'grid', 
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr 1fr' }, 
          gap: 3, 
          mb: 4 
        }}>
          <Card elevation={3} sx={{ borderRadius: '16px', textAlign: 'center', p: 2 }}>
            <Assessment sx={{ fontSize: 40, color: '#2196F3', mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#2196F3' }}>
              {reportData.totalReservations}
            </Typography>
            <Typography variant="body2" sx={{ color: '#666' }}>
              Total de Reservas
            </Typography>
          </Card>
          <Card elevation={3} sx={{ borderRadius: '16px', textAlign: 'center', p: 2 }}>
            <TrendingUp sx={{ fontSize: 40, color: '#4CAF50', mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#4CAF50' }}>
              {reportData.completedSessions}
            </Typography>
            <Typography variant="body2" sx={{ color: '#666' }}>
              Sessões Completadas
            </Typography>
          </Card>
          <Card elevation={3} sx={{ borderRadius: '16px', textAlign: 'center', p: 2 }}>
            <Schedule sx={{ fontSize: 40, color: '#FF9800', mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#FF9800' }}>
              {reportData.averageSessionDuration}min
            </Typography>
            <Typography variant="body2" sx={{ color: '#666' }}>
              Duração Média
            </Typography>
          </Card>
          <Card elevation={3} sx={{ borderRadius: '16px', textAlign: 'center', p: 2 }}>
            <Computer sx={{ fontSize: 40, color: '#9C27B0', mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#9C27B0' }}>
              {reportData.computerUsage.length}
            </Typography>
            <Typography variant="body2" sx={{ color: '#666' }}>
              Computadores Usados
            </Typography>
          </Card>
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
          {/* Horários de Pico */}
          <Card elevation={3} sx={{ borderRadius: '16px' }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                <BarChart sx={{ color: '#2196F3' }} />
                Horários de Pico
              </Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Horário</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Reservas</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {reportData.peakHours.map((peak, index) => (
                      <TableRow key={index}>
                        <TableCell>{peak.hour}:00 - {peak.hour + 1}:00</TableCell>
                        <TableCell>
                          <Chip 
                            label={peak.count} 
                            size="small" 
                            color="primary" 
                            variant="outlined" 
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>

          {/* Uso por Computador */}
          <Box>
            <Card elevation={3} sx={{ borderRadius: '16px' }}>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Computer sx={{ color: '#4CAF50' }} />
                  Uso por Computador
                </Typography>
                <TableContainer sx={{ maxHeight: 300 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 600 }}>PC</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Reservas</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Horas</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {reportData.computerUsage.slice(0, 10).map((comp, index) => (
                        <TableRow key={index}>
                          <TableCell>#{comp.computerNumber}</TableCell>
                          <TableCell>{comp.usage}</TableCell>
                          <TableCell>{comp.hours}h</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Box>
        </Box>

        {/* Atividade por Usuário */}
        <Box sx={{ mt: 3 }}>
          <Card elevation={3} sx={{ borderRadius: '16px' }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Person sx={{ color: '#FF9800' }} />
                Top 10 Usuários Mais Ativos
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Posição</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Usuário</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Reservas</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Horas de Uso</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {reportData.userActivity.map((user, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Chip 
                            label={`#${index + 1}`} 
                            size="small" 
                            color={index < 3 ? 'primary' : 'default'}
                            sx={{ fontWeight: 600 }}
                          />
                        </TableCell>
                        <TableCell sx={{ fontWeight: 500 }}>{user.userName}</TableCell>
                        <TableCell>{user.reservations}</TableCell>
                        <TableCell>{user.hours}h</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Box>
      </Box>
    );
  };

  const renderIssuesReport = () => {
    if (!issuesReport) return null;

    return (
      <Box>
        {/* Resumo de Problemas */}
        <Box sx={{ 
          display: 'grid', 
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr 1fr' }, 
          gap: 3, 
          mb: 4 
        }}>
          <Card elevation={3} sx={{ borderRadius: '16px', textAlign: 'center', p: 2 }}>
            <BugReport sx={{ fontSize: 40, color: '#F44336', mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#F44336' }}>
              {issuesReport.totalIssues}
            </Typography>
            <Typography variant="body2" sx={{ color: '#666' }}>
              Total de Problemas
            </Typography>
          </Card>
          <Card elevation={3} sx={{ borderRadius: '16px', textAlign: 'center', p: 2 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#FF9800' }}>
              {issuesReport.openIssues}
            </Typography>
            <Typography variant="body2" sx={{ color: '#666' }}>
              Problemas Abertos
            </Typography>
          </Card>
          <Card elevation={3} sx={{ borderRadius: '16px', textAlign: 'center', p: 2 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#4CAF50' }}>
              {issuesReport.resolvedIssues}
            </Typography>
            <Typography variant="body2" sx={{ color: '#666' }}>
              Problemas Resolvidos
            </Typography>
          </Card>
          <Card elevation={3} sx={{ borderRadius: '16px', textAlign: 'center', p: 2 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#9C27B0' }}>
              {issuesReport.averageResolutionTime}h
            </Typography>
            <Typography variant="body2" sx={{ color: '#666' }}>
              Tempo Médio de Resolução
            </Typography>
          </Card>
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
          {/* Problemas por Tipo */}
          <Card elevation={3} sx={{ borderRadius: '16px' }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                Problemas por Tipo
              </Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Tipo</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Quantidade</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {Object.entries(issuesReport.issuesByType).map(([type, count]) => (
                      <TableRow key={type}>
                        <TableCell sx={{ textTransform: 'capitalize' }}>{type}</TableCell>
                        <TableCell>{count as number}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                </TableContainer>
            </CardContent>
          </Card>

          {/* Problemas por Computador */}
          <Box>
            <Card elevation={3} sx={{ borderRadius: '16px' }}>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                  Problemas por Computador
                </Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 600 }}>Computador</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Problemas</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {Object.entries(issuesReport.issuesByComputer)
                        .sort(([,a], [,b]) => (b as number) - (a as number))
                        .slice(0, 10)
                        .map(([computer, count]) => (
                        <TableRow key={computer}>
                          <TableCell>PC #{computer}</TableCell>
                          <TableCell>
                            <Chip 
                              label={count as number} 
                              size="small" 
                              color="error" 
                              variant="outlined" 
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Box>
        </Box>
      </Box>
    );
  };

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 2, color: '#333' }}>
          📊 Relatórios e Análises
        </Typography>
        <Typography variant="body1" sx={{ color: '#666' }}>
          Gere relatórios detalhados sobre o uso do laboratório e problemas técnicos
        </Typography>
      </Box>

      {/* Filtros */}
      <Card elevation={3} sx={{ borderRadius: '16px', mb: 3 }}>
        <CardContent>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
            Configurar Relatório
          </Typography>
          
          <Box sx={{ 
            display: 'grid', 
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr 1fr' }, 
            gap: 3, 
            alignItems: 'center' 
          }}>
            <TextField
              fullWidth
              label="Data Inicial"
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              fullWidth
              label="Data Final"
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              InputLabelProps={{ shrink: true }}
            />
            <FormControl fullWidth>
              <InputLabel>Tipo de Relatório</InputLabel>
              <Select
                value={filters.reportType}
                label="Tipo de Relatório"
                onChange={(e) => setFilters({ ...filters, reportType: e.target.value })}
              >
                <MenuItem value="usage">Uso do Laboratório</MenuItem>
                <MenuItem value="issues">Problemas Técnicos</MenuItem>
              </Select>
            </FormControl>
            <Button
              fullWidth
              variant="contained"
              size="large"
              onClick={handleGenerateReport}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : <Assessment />}
              sx={{ borderRadius: '20px', height: 56 }}
            >
              {loading ? 'Gerando...' : 'Gerar Relatório'}
            </Button>
          </Box>
        </CardContent>
      </Card>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: '12px' }}>
          {error}
        </Alert>
      )}

      {/* Resultados */}
      {(reportData || issuesReport) && (
        <Card elevation={3} sx={{ borderRadius: '16px' }}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Resultados do Relatório
              </Typography>
              {reportData && (
                <Button
                  variant="outlined"
                  startIcon={<Download />}
                  onClick={handleExportCSV}
                  sx={{ borderRadius: '20px' }}
                >
                  Exportar CSV
                </Button>
              )}
            </Box>

            {filters.reportType === 'usage' && renderUsageReport()}
            {filters.reportType === 'issues' && renderIssuesReport()}
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default ReportsManagement;
