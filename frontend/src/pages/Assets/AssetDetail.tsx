import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import { ArrowBack, Edit } from '@mui/icons-material';
import apiService from '../../services/api';
import { Asset, PMSchedule } from '../../types';

const AssetDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [asset, setAsset] = useState<Asset | null>(null);
  const [pmSchedules, setPMSchedules] = useState<PMSchedule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadAssetDetails();
    }
  }, [id]);

  const loadAssetDetails = async () => {
    try {
      setLoading(true);
      const [assetData, pmData] = await Promise.all([
        apiService.getAsset(id!),
        apiService.getPMSchedules([['asset', '=', id]]),
      ]);
      setAsset(assetData.data);
      setPMSchedules(pmData.data || []);
    } catch (error) {
      console.error('Error loading asset details:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending':
        return 'warning';
      case 'Completed':
        return 'success';
      case 'Overdue':
        return 'error';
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

  if (!asset) {
    return (
      <Box>
        <Typography>Asset not found</Typography>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Button
            startIcon={<ArrowBack />}
            onClick={() => navigate('/assets')}
            variant="outlined"
          >
            Back
          </Button>
          <Typography variant="h4" fontWeight={700}>
            {asset.asset_name}
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<Edit />}>
          Edit Asset
        </Button>
      </Box>

      <Grid container spacing={3}>
        {/* Asset Information */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Asset Information
            </Typography>
            <Divider sx={{ my: 2 }} />
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Asset ID
                </Typography>
                <Typography variant="body1" fontWeight={500}>
                  {asset.name}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Type
                </Typography>
                <Typography variant="body1" fontWeight={500}>
                  {asset.asset_type}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Outlet
                </Typography>
                <Typography variant="body1" fontWeight={500}>
                  {asset.outlet}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Status
                </Typography>
                <Chip label={asset.status} color="success" size="small" />
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Installation Date
                </Typography>
                <Typography variant="body1" fontWeight={500}>
                  {new Date(asset.installation_date).toLocaleDateString()}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Serial Number
                </Typography>
                <Typography variant="body1" fontWeight={500}>
                  {asset.serial_number || '-'}
                </Typography>
              </Grid>
              {asset.warranty_expiry && (
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Warranty Expiry
                  </Typography>
                  <Typography variant="body1" fontWeight={500}>
                    {new Date(asset.warranty_expiry).toLocaleDateString()}
                  </Typography>
                </Grid>
              )}
            </Grid>
          </Paper>
        </Grid>

        {/* Maintenance Summary */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Maintenance Summary
            </Typography>
            <Divider sx={{ my: 2 }} />
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'success.light', borderRadius: 2 }}>
                  <Typography variant="h4" fontWeight={700} color="success.dark">
                    {pmSchedules.filter((pm) => pm.status === 'Completed').length}
                  </Typography>
                  <Typography variant="body2" color="success.dark">
                    Completed PM
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={6}>
                <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'warning.light', borderRadius: 2 }}>
                  <Typography variant="h4" fontWeight={700} color="warning.dark">
                    {pmSchedules.filter((pm) => pm.status === 'Pending').length}
                  </Typography>
                  <Typography variant="body2" color="warning.dark">
                    Pending PM
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={6}>
                <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'error.light', borderRadius: 2 }}>
                  <Typography variant="h4" fontWeight={700} color="error.dark">
                    {pmSchedules.filter((pm) => pm.status === 'Overdue').length}
                  </Typography>
                  <Typography variant="body2" color="error.dark">
                    Overdue PM
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={6}>
                <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'info.light', borderRadius: 2 }}>
                  <Typography variant="h4" fontWeight={700} color="info.dark">
                    {pmSchedules.length}
                  </Typography>
                  <Typography variant="body2" color="info.dark">
                    Total PM Schedules
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* PM Schedules */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              PM Schedules
            </Typography>
            <Divider sx={{ my: 2 }} />
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell fontWeight={600}>Task</TableCell>
                    <TableCell fontWeight={600}>Frequency</TableCell>
                    <TableCell fontWeight={600}>Due Date</TableCell>
                    <TableCell fontWeight={600}>Status</TableCell>
                    <TableCell fontWeight={600}>Technician</TableCell>
                    <TableCell fontWeight={600}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pmSchedules.map((pm) => (
                    <TableRow key={pm.name} hover>
                      <TableCell>{pm.pm_task}</TableCell>
                      <TableCell>{pm.frequency}</TableCell>
                      <TableCell>{new Date(pm.due_date).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Chip label={pm.status} color={getStatusColor(pm.status)} size="small" />
                      </TableCell>
                      <TableCell>{pm.assigned_technician || '-'}</TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          onClick={() => navigate(`/pm-schedules/${pm.name}`)}
                        >
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {pmSchedules.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                        <Typography color="text.secondary">
                          No PM schedules found for this asset
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AssetDetail;
