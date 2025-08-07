import React, { useState } from 'react';
import {
  Box,
  Button,
  Typography,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  IconButton
} from '@mui/material';
import {
  CloudUpload,
  Delete,
  Photo
} from '@mui/icons-material';

interface CloudinaryUploadProps {
  onUploadSuccess: (url: string) => void;
  onUploadError?: (error: string) => void;
  maxFiles?: number;
  acceptedTypes?: string[];
  folder?: string;
}

const CloudinaryUpload: React.FC<CloudinaryUploadProps> = ({
  onUploadSuccess,
  onUploadError,
  maxFiles = 5,
  acceptedTypes = ['image/jpeg', 'image/png', 'image/gif'],
  folder = 'medlab-scheduler'
}) => {
  const [uploading, setUploading] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [error, setError] = useState<string>('');

  const cloudName = process.env.REACT_APP_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = 'medlab_preset'; // Você precisa criar este preset no Cloudinary

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    if (!cloudName) {
      setError('Cloudinary não configurado. Verifique as variáveis de ambiente.');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const uploadPromises = Array.from(files).map(async (file) => {
        // Validar tipo de arquivo
        if (!acceptedTypes.includes(file.type)) {
          throw new Error(`Tipo de arquivo não suportado: ${file.type}`);
        }

        // Validar tamanho (máximo 5MB)
        if (file.size > 5 * 1024 * 1024) {
          throw new Error('Arquivo muito grande. Máximo 5MB.');
        }

        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', uploadPreset);
        formData.append('folder', folder);

        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
          {
            method: 'POST',
            body: formData,
          }
        );

        if (!response.ok) {
          throw new Error('Erro no upload da imagem');
        }

        const data = await response.json();
        return data.secure_url;
      });

      const urls = await Promise.all(uploadPromises);
      
      setUploadedImages(prev => [...prev, ...urls]);
      urls.forEach(url => onUploadSuccess(url));

    } catch (err: any) {
      const errorMessage = err.message || 'Erro no upload das imagens';
      setError(errorMessage);
      if (onUploadError) {
        onUploadError(errorMessage);
      }
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (urlToRemove: string) => {
    setUploadedImages(prev => prev.filter(url => url !== urlToRemove));
  };

  return (
    <Box>
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Box sx={{ textAlign: 'center', py: 2 }}>
            <input
              accept={acceptedTypes.join(',')}
              style={{ display: 'none' }}
              id="cloudinary-upload"
              multiple
              type="file"
              onChange={handleFileUpload}
              disabled={uploading || uploadedImages.length >= maxFiles}
            />
            <label htmlFor="cloudinary-upload">
              <Button
                variant="outlined"
                component="span"
                disabled={uploading || uploadedImages.length >= maxFiles}
                startIcon={uploading ? <CircularProgress size={20} /> : <CloudUpload />}
                sx={{
                  borderColor: '#0066CC',
                  color: '#0066CC',
                  '&:hover': {
                    borderColor: '#00E5FF',
                    color: '#00E5FF',
                    background: 'rgba(0, 229, 255, 0.1)'
                  }
                }}
              >
                {uploading ? 'Enviando...' : 'Selecionar Fotos'}
              </Button>
            </label>
          </Box>

          <Typography variant="body2" sx={{ textAlign: 'center', color: '#B0BEC5', mt: 1 }}>
            Máximo {maxFiles} fotos • JPG, PNG, GIF • Até 5MB cada
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Preview das imagens enviadas */}
      {uploadedImages.length > 0 && (
        <Box>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
            Fotos Enviadas ({uploadedImages.length})
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            {uploadedImages.map((url, index) => (
              <Card key={index} sx={{ position: 'relative', width: 120, height: 120 }}>
                <Box
                  component="img"
                  src={url}
                  alt={`Upload ${index + 1}`}
                  sx={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    borderRadius: 1
                  }}
                />
                <IconButton
                  size="small"
                  onClick={() => removeImage(url)}
                  sx={{
                    position: 'absolute',
                    top: 4,
                    right: 4,
                    background: 'rgba(244, 67, 54, 0.8)',
                    color: '#FFFFFF',
                    '&:hover': {
                      background: 'rgba(244, 67, 54, 1)',
                    }
                  }}
                >
                  <Delete fontSize="small" />
                </IconButton>
              </Card>
            ))}
          </Box>
        </Box>
      )}

      {uploadedImages.length === 0 && !uploading && (
        <Box sx={{ textAlign: 'center', py: 4, color: '#B0BEC5' }}>
          <Photo sx={{ fontSize: 48, mb: 2, opacity: 0.5 }} />
          <Typography variant="body2">
            Nenhuma foto enviada ainda
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default CloudinaryUpload;
