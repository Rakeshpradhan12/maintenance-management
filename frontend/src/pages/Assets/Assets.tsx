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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import apiService from '../../services/api';
import { Asset, AssetType, Outlet } from '../../types';

const Assets: React.FC = () => {
  const navigate = useNavigate();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [filteredAssets, setFilteredAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [assetTypes, setAssetTypes] = useState<AssetType[]>([]);
  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    asset_name: '',
    asset_type: '',
    outlet: '',
    installation_date: '',
    serial_number: '',
    status: 'Active',
    warranty_expiry: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterAssets();
  }, [searchTerm, assets]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [assetsData, typesData, outletsData] = await Promise.all([
        apiService.getAssets(),
        apiService.getAssetTypes(),
        apiService.getOutlets(),
      ]);
      setAssets(assetsData.data || []);
      setFilteredAssets(assetsData.data || []);
      setAssetTypes(typesData.data || []);
      setOutlets(outletsData.data || []);
    } catch (error) {
      console.error('Error loading assets:', error);
      setError('Failed to load assets. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const filterAssets = () => {
    if (!searchTerm) {
      setFilteredAssets(assets);
      return;
    }
    const filtered = assets.filter(
      (asset) =>
        asset.asset_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        asset.asset_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        asset.outlet?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        asset.serial_number?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredAssets(filtered);
  };

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleOpenDialog = () => {
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setFormData({
      asset_name: '',
      asset_type: '',
      outlet: '',
      installation_date: '',
      serial_number: '',
      status: 'Active',
      warranty_expiry: '',
    });
    setError('');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async () => {
    try {
      setError('');
      const dataToSubmit = {
        doctype: 'Asset',
        ...formData,
      };
      await apiService.createAsset(dataToSubmit);
      setSuccess('Asset created successfully! PM Schedules are being generated.');
      handleCloseDialog();
      loadData();
      setTimeout(() => setSuccess(''), 5000);
    } catch (error: any) {
      console.error('Error creating asset:', error);
      setError(error.response?.data?.message || 'Failed to create asset. Please try again.');
    }
  };

  const handleView = (id: string) => {
    navigate(`/assets/${id}`);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this asset?')) {
      try {
        await apiService.deleteAsset(id);
        setSuccess('Asset deleted successfully');
        loadData();
        setTimeout(() => setSuccess(''), 3000);
      } catch (error) {
        setError('Failed to delete asset');
      }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active':
        return 'success';
      case 'Inactive':
        return 'default';
      case 'Under Maintenance':
        return 'warning';
      default:
        return 'default';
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
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>
          Assets Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenDialog}
          sx={{ borderRadius: 2 }}
        >
          Add Asset
        </Button>
      </Box>

      {/* Alerts */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      {/* Search */}
      <TextField
        fullWidth
        placeholder="Search assets by name, type, outlet, or serial number..."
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

      {/* Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: 'primary.main' }}>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Asset Name</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Type</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Outlet</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Serial Number</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Installation Date</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }}>Status</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 600 }} align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredAssets
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((asset) => (
                <TableRow key={asset.name} hover>
                  <TableCell>{asset.asset_name}</TableCell>
                  <TableCell>{asset.asset_type}</TableCell>
                  <TableCell>{asset.outlet}</TableCell>
                  <TableCell>{asset.serial_number || '-'}</TableCell>
                  <TableCell>{new Date(asset.installation_date).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Chip
                      label={asset.status}
                      color={getStatusColor(asset.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => handleView(asset.name)}
                      title="View Details"
                    >
                      <ViewIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => handleDelete(asset.name)}
                      title="Delete"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            {filteredAssets.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
                  <Typography color="text.secondary">
                    No assets found. {searchTerm && 'Try adjusting your search.'}
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25, 50]}
          component="div"
          count={filteredAssets.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>

      {/* Create Asset Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Asset</DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              label="Asset Name"
              name="asset_name"
              value={formData.asset_name}
              onChange={handleInputChange}
              required
              fullWidth
            />
            <TextField
              label="Asset Type"
              name="asset_type"
              value={formData.asset_type}
              onChange={handleInputChange}
              select
              required
              fullWidth
            >
              {assetTypes.map((type) => (
                <MenuItem key={type.name} value={type.name}>
                  {type.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Outlet"
              name="outlet"
              value={formData.outlet}
              onChange={handleInputChange}
              select
              required
              fullWidth
            >
              {outlets.map((outlet) => (
                <MenuItem key={outlet.name} value={outlet.name}>
                  {outlet.outlet_name} ({outlet.city})
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Installation Date"
              name="installation_date"
              type="date"
              value={formData.installation_date}
              onChange={handleInputChange}
              required
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="Serial Number"
              name="serial_number"
              value={formData.serial_number}
              onChange={handleInputChange}
              fullWidth
            />
            <TextField
              label="Status"
              name="status"
              value={formData.status}
              onChange={handleInputChange}
              select
              required
              fullWidth
            >
              <MenuItem value="Active">Active</MenuItem>
              <MenuItem value="Inactive">Inactive</MenuItem>
              <MenuItem value="Under Maintenance">Under Maintenance</MenuItem>
            </TextField>
            <TextField
              label="Warranty Expiry"
              name="warranty_expiry"
              type="date"
              value={formData.warranty_expiry}
              onChange={handleInputChange}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            Create Asset
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Assets;
