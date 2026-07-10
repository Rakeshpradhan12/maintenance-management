import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Visibility as ViewIcon,
} from '@mui/icons-material';
import apiService from '../../services/api';
import { MaintenanceTicket, Asset, Outlet } from '../../types';

const Tickets: React.FC = () => {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState<MaintenanceTicket[]>([]);
  const [filteredTickets, setFilteredTickets] = useState<MaintenanceTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    outlet: '',
    asset: '',
    category: '',
    priority: 'Medium',
    description: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterTickets();
  }, [searchTerm, tickets]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [ticketsData, outletsData, assetsData] = await Promise.all([
        apiService.getTickets(),
        apiService.getOutlets(),
        apiService.getAssets(),
      ]);
      setTickets(ticketsData.data || []);
      setFilteredTickets(ticketsData.data || []);
      setOutlets(outletsData.data || []);
      setAssets(assetsData.data || []);
    } catch (error) {
      console.error('Error loading tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterTickets = () => {
    if (!searchTerm) {
      setFilteredTickets(tickets);
      return;
    }
    const filtered = tickets.filter(
      (ticket) =>
        ticket.outlet?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.asset?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredTickets(filtered);
  };

  const handleSubmit = async () => {
    try {
      setError('');
      await apiService.createTicket({
        doctype: 'Maintenance Ticket',
        ...formData,
        reported_date: new Date().toISOString().split('T')[0],
        status: 'Open',
      });
      setSuccess('Ticket created successfully!');
      setOpenDialog(false);
      loadData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to create ticket');
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Critical': return 'error';
      case 'High': return 'warning';
      case 'Medium': return 'info';
      case 'Low': return 'default';
      default: return 'default';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Open': return 'error';
      case 'Assigned': return 'warning';
      case 'In Progress': return 'info';
      case 'Resolved': return 'success';
      case 'Closed': return 'default';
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
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>
          Maintenance Tickets
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpenDialog(true)}>
          Create Ticket
        </Button>
      </Box>

      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TextField
        fullWidth
        placeholder="Search tickets..."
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
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Ticket ID</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Outlet</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Asset</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Category</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Priority</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Status</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Reported Date</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }} align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredTickets
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((ticket) => (
                <TableRow key={ticket.name} hover>
                  <TableCell fontWeight={600}>{ticket.name}</TableCell>
                  <TableCell>{ticket.outlet}</TableCell>
                  <TableCell>{ticket.asset}</TableCell>
                  <TableCell>{ticket.category}</TableCell>
                  <TableCell>
                    <Chip label={ticket.priority} color={getPriorityColor(ticket.priority)} size="small" />
                  </TableCell>
                  <TableCell>
                    <Chip label={ticket.status} color={getStatusColor(ticket.status)} size="small" />
                  </TableCell>
                  <TableCell>{new Date(ticket.reported_date).toLocaleDateString()}</TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => navigate(`/tickets/${ticket.name}`)}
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
          count={filteredTickets.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
        />
      </TableContainer>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create Maintenance Ticket</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              label="Outlet"
              name="outlet"
              value={formData.outlet}
              onChange={(e) => setFormData({ ...formData, outlet: e.target.value })}
              select
              required
              fullWidth
            >
              {outlets.map((outlet) => (
                <MenuItem key={outlet.name} value={outlet.name}>
                  {outlet.outlet_name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Asset"
              name="asset"
              value={formData.asset}
              onChange={(e) => setFormData({ ...formData, asset: e.target.value })}
              select
              required
              fullWidth
            >
              {assets.map((asset) => (
                <MenuItem key={asset.name} value={asset.name}>
                  {asset.asset_name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Category"
              name="category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              fullWidth
            />
            <TextField
              label="Priority"
              name="priority"
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              select
              fullWidth
            >
              <MenuItem value="Low">Low</MenuItem>
              <MenuItem value="Medium">Medium</MenuItem>
              <MenuItem value="High">High</MenuItem>
              <MenuItem value="Critical">Critical</MenuItem>
            </TextField>
            <TextField
              label="Description"
              name="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              multiline
              rows={4}
              fullWidth
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">Create Ticket</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Tickets;
