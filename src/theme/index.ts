import { createTheme } from '@mui/material/styles';

// Medical-Tech color palette
const medicalBlue = '#0066CC';
const techCyan = '#00E5FF';
const medicalGreen = '#4CAF50';
const warningAmber = '#FF9800';
const criticalRed = '#F44336';
const darkBackground = '#0A0E27';
const surfaceColor = '#1A1F3A';
const cardColor = '#252B4A';

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: medicalBlue,
      light: '#3385D6',
      dark: '#004499',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: techCyan,
      light: '#33E8FF',
      dark: '#00B8CC',
      contrastText: '#000000',
    },
    success: {
      main: medicalGreen,
      light: '#6FBF73',
      dark: '#357A38',
    },
    warning: {
      main: warningAmber,
      light: '#FFB74D',
      dark: '#F57C00',
    },
    error: {
      main: criticalRed,
      light: '#F6685E',
      dark: '#AA2E25',
    },
    background: {
      default: darkBackground,
      paper: surfaceColor,
    },
    text: {
      primary: '#FFFFFF',
      secondary: '#B0BEC5',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 700,
      background: `linear-gradient(45deg, ${medicalBlue}, ${techCyan})`,
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 600,
      color: '#FFFFFF',
    },
    h3: {
      fontSize: '1.5rem',
      fontWeight: 600,
      color: '#FFFFFF',
    },
    h4: {
      fontSize: '1.25rem',
      fontWeight: 500,
      color: '#FFFFFF',
    },
    body1: {
      fontSize: '1rem',
      color: '#FFFFFF',
    },
    body2: {
      fontSize: '0.875rem',
      color: '#B0BEC5',
    },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          background: `linear-gradient(135deg, ${cardColor}CC, ${surfaceColor}CC)`,
          backdropFilter: 'blur(10px)',
          border: `1px solid ${medicalBlue}33`,
          borderRadius: '16px',
          boxShadow: '0 8px 32px rgba(0, 102, 204, 0.1)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '12px',
          textTransform: 'none',
          fontWeight: 600,
          padding: '12px 24px',
        },
        contained: {
          background: `linear-gradient(45deg, ${medicalBlue}, ${techCyan})`,
          boxShadow: '0 4px 16px rgba(0, 102, 204, 0.3)',
          '&:hover': {
            background: `linear-gradient(45deg, ${medicalBlue}DD, ${techCyan}DD)`,
            boxShadow: '0 6px 20px rgba(0, 102, 204, 0.4)',
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: `linear-gradient(90deg, ${darkBackground}F0, ${surfaceColor}F0)`,
          backdropFilter: 'blur(20px)',
          borderBottom: `1px solid ${medicalBlue}33`,
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          background: `linear-gradient(180deg, ${surfaceColor}, ${cardColor})`,
          borderRight: `1px solid ${medicalBlue}33`,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: '8px',
          fontWeight: 500,
        },
      },
    },
  },
});

export default theme;
