import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Paper,
  Grid,
  Chip,
  TextField,
  MenuItem,
  Alert,
  CircularProgress,
} from '@mui/material';
import { ArrowBack, CheckCircle, Warning } from '@mui/icons-material';
import apiService from '../../services/api';
import { PMSchedule } from '../../types';

const PMScheduleDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [schedule, setSchedule] = useState<PMSchedule | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    status: '',
    completion_date: '',
    actual_duration: '',
    remarks: '',
    inspection_failed: 0,
    failure_description: '',
  });

  useEffect(() => {
    if (id) loadSchedule();
  }, [id]);

  const loadSchedule = async () => {
    try {
      setLoading(true);
      const data = await apiService.getPMSchedule(id!);
      setSchedule(data.data);
      setFormData({
        status: data.data.status || '',
        completion_date: data.data.completion_date || '',
        actual_duration: data.data.actual_duration || '',
        remarks: data.data.remarks || '',
        inspection_failed: data.data.inspection_failed || 0,
        failure_description: data.data.failure_description || '',
      });
    } catch (error) {
      console.error('Error loading PM schedule:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCompletePM = async () => {
    try {
      setUpdating(true);
      setError('');
      await apiService.updatePMSchedule(id!, {
        status: 'Completed',
        completion_date: new Date().toISOString().split('T')[0],
        ...formData,
      });
      setSuccess('PM completed successfully! Next PM schedule will be auto-created.');
      setTimeout(() => navigate('/pm-schedules'), 2000);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to complete PM');
    } finally {
      setUpdating(false);
    }
  };

  const handleCreateTicket = async () => {
    try {
      setUpdating(true);
      const ticketId = await apiService.createReactiveTicket(id!);
      setSuccess(`Reactive ticket ${ticketId} created successfully!`);
      setTimeout(() => navigate(`/tickets/${ticketId}`), 2000);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to create ticket');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress size={60} />
      </Box>
    );
  }

  if (!schedule) return <Typography>Schedule not found</Typography>;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Button
            startIcon={<ArrowBack />}
            onClick={() => navigate('/pm-schedules')}
            variant="outlined"
          >
            Back
          </Button>
          <Typography variant="h4" fontWeight={700}>
            PM Schedule Detail
          </Typography>
        </Box>
        {schedule.status === 'Pending' && (
          <Button
            variant="contained"
            color="success"
            startIcon={<CheckCircle />}
            onClick={handleCompletePM}
            disabled={updating}
          >
            Complete PM
          </Button>
        )}
      </Box>

      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Schedule Information
            </Typography>
            <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box>
                <Typography variant="body2" color="text.secondary">Task</Typography>
                <Typography variant="body1" fontWeight={500}>{schedule.pm_task}</Typography>
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">Asset</Typography>
                <Typography variant="body1" fontWeight={500}>{schedule.asset}</Typography>
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">Frequency</Typography>
                <Typography variant="body1" fontWeight={500}>{schedule.frequency}</Typography>
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">Due Date</Typography>
                <Typography variant="body1" fontWeight={500}>
                  {new Date(schedule.due_date).toLocaleDateString()}
                </Typography>
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">Status</Typography>
                <Chip
                  label={schedule.status}
                  color={schedule.status === 'Completed' ? 'success' : schedule.status === 'Overdue' ? 'error' : 'warning'}
                />
              </Box>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Completion Details
            </Typography>
            <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                label="Actual Duration (hours)"
                type="number"
                value={formData.actual_duration}
                onChange={(e) => setFormData({ ...formData, actual_duration: e.target.value })}
                fullWidth
              />
              <TextField
                label="Remarks"
                multiline
                rows={3}
                value={formData.remarks}
                onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                fullWidth
              />
              <TextField
                label="Inspection Failed?"
                select
                value={formData.inspection_failed}
                onChange={(e) => setFormData({ ...formData, inspection_failed: Number(e.target.value) })}
                fullWidth
              >
                <MenuItem value={0}>No</MenuItem>
                <MenuItem value={1}>Yes</MenuItem>
              </TextField>
              {formData.inspection_failed === 1 && (
                <>
                  <TextField
                    label="Failure Description"
                    multiline
                    rows={3}
                    value={formData.failure_description}
                    onChange={(e) => setFormData({ ...formData, failure_description: e.target.value })}
                    fullWidth
                  />
                  <Button
                    variant="contained"
                    color="warning"
                    startIcon={<Warning />}
                    onClick={handleCreateTicket}
                    disabled={updating}
                  >
                    Create Reactive Ticket
                  </Button>
                </>
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default PMScheduleDetail;
