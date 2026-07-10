import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  Chip,
  TextField,
  InputAdornment,
  CircularProgress,
  Tabs,
  Tab,
} from '@mui/material';
import { Search as SearchIcon, Visibility as ViewIcon } from '@mui/icons-material';
import apiService from '../../services/api';
import { PMSchedule } from '../../types';

const PMSchedules: React.FC = () => {
  const navigate = useNavigate();
  const [schedules, setSchedules] = useState<PMSchedule[]>([]);
  const [filteredSchedules, setFilteredSchedules] = useState<PMSchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    loadSchedules();
  }, []);

  useEffect(() => {
    filterSchedules();
  }, [searchTerm, schedules, tabValue]);

  const loadSchedules = async () => {
    try {
      setLoading(true);
      const data = await apiService.getPMSchedules();
      setSchedules(data.data || []);
    } catch (error) {
      console.error('Error loading PM schedules:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterSchedules = () => {
    let filtered = schedules;

    // Filter by tab
    if (tabValue === 1) filtered = schedules.filter((s) => s.status === 'Pending');
    else if (tabValue === 2) filtered = schedules.filter((s) => s.status === 'Overdue');
    else if (tabValue === 3) filtered = schedules.filter((s) => s.status === 'Completed');

    // Filter by search
    if (searchTerm) {
      filtered = filtered.filter(
        (s) =>
          s.pm_task?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.asset?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredSchedules(filtered);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending': return 'warning';
      case 'Completed': return 'success';
      case 'Overdue': return 'error';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} sx={{ mb: 3 }}>
        PM Schedules
      </Typography>

      <Paper sx={{ mb: 3 }}>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
          <Tab label={`All (${schedules.length})`} />
          <Tab label={`Pending (${schedules.filter(s => s.status === 'Pending').length})`} />
          <Tab label={`Overdue (${schedules.filter(s => s.status === 'Overdue').length})`} />
          <Tab label={`Completed (${schedules.filter(s => s.status === 'Completed').length})`} />
        </Tabs>
      </Paper>

      <TextField
        fullWidth
        placeholder="Search PM schedules..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        sx={{ mb: 3 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        }}
      />

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: 'primary.main' }}>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Task</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Asset</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Frequency</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Due Date</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Status</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Technician</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }} align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredSchedules
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((schedule) => (
                <TableRow key={schedule.name} hover>
                  <TableCell>{schedule.pm_task}</TableCell>
                  <TableCell>{schedule.asset}</TableCell>
                  <TableCell>{schedule.frequency}</TableCell>
                  <TableCell>{new Date(schedule.due_date).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Chip label={schedule.status} color={getStatusColor(schedule.status)} size="small" />
                  </TableCell>
                  <TableCell>{schedule.assigned_technician || '-'}</TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => navigate(`/pm-schedules/${schedule.name}`)}
                    >
                      <ViewIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25, 50]}
          component="div"
          count={filteredSchedules.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
        />
      </TableContainer>
    </Box>
  );
};

export default PMSchedules;
