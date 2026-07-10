import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Typography, Button, Paper } from '@mui/material';
import { ArrowBack } from '@mui/icons-material';

const TicketDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/tickets')} variant="outlined">
          Back
        </Button>
        <Typography variant="h4" fontWeight={700}>
          Ticket Details
        </Typography>
      </Box>
      <Paper sx={{ p: 3 }}>
        <Typography>Ticket ID: {id}</Typography>
      </Paper>
    </Box>
  );
};

export default TicketDetail;
