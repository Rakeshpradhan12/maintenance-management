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
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Visibility as ViewIcon,
} from '@mui/icons-material';
import apiService from '../../services/api';
import { Outlet } from '../../types';

const Outlets: React.FC = () => {
  const navigate = useNavigate();
  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const [filteredOutlets, setFilteredOutlets] = useState<Outlet[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadOutlets();
  }, []);

  useEffect(() => {
    filterOutlets();
  }, [searchTerm, outlets]);

  const loadOutlets = async () => {
    try {
      setLoading(true);
      const data = await apiService.getOutlets();
      setOutlets(data.data || []);
      setFilteredOutlets(data.data || []);
    } catch (error) {
      console.error('Error loading outlets:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterOutlets = () => {
    if (!searchTerm) {
      setFilteredOutlets(outlets);
      return;
    }
    const filtered = outlets.filter(
      (outlet) =>
        outlet.outlet_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        outlet.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        outlet.zone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        outlet.outlet_code?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredOutlets(filtered);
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
          Outlets ({outlets.length})
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />}>
          Add Outlet
        </Button>
      </Box>

      <TextField
        fullWidth
        placeholder="Search outlets by name, code, city, or zone..."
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
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Outlet Code</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Name</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>City</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Zone</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Manager</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Status</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }} align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredOutlets
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((outlet) => (
                <TableRow key={outlet.name} hover>
                  <TableCell fontWeight={600}>{outlet.outlet_code}</TableCell>
                  <TableCell>{outlet.outlet_name}</TableCell>
                  <TableCell>{outlet.city}</TableCell>
                  <TableCell>{outlet.zone}</TableCell>
                  <TableCell>{outlet.manager || '-'}</TableCell>
                  <TableCell>
                    <Chip
                      label={outlet.active ? 'Active' : 'Inactive'}
                      color={outlet.active ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => navigate(`/outlets/${outlet.name}`)}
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
          count={filteredOutlets.length}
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

export default Outlets;
