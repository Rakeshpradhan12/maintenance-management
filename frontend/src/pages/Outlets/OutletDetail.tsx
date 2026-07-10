import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Typography, Button, Paper } from '@mui/material';
import { ArrowBack } from '@mui/icons-material';

const OutletDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/outlets')} variant="outlined">
          Back
        </Button>
        <Typography variant="h4" fontWeight={700}>
          Outlet Details
        </Typography>
      </Box>
      <Paper sx={{ p: 3 }}>
        <Typography>Outlet ID: {id}</Typography>
        <Typography color="text.secondary" sx={{ mt: 2 }}>
          Detailed outlet information will be displayed here.
        </Typography>
      </Paper>
    </Box>
  );
};

export default OutletDetail;
