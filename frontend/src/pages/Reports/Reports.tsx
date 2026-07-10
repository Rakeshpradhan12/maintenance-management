import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Paper,
  Card,
  CardContent,
  CardActions,
  Button,
} from '@mui/material';
import {
  Assessment,
  BarChart,
  PieChart,
  Timeline,
  TrendingUp,
} from '@mui/icons-material';

const Reports: React.FC = () => {
  const reports = [
    {
      title: 'Overdue PM Report',
      description: 'View all overdue preventive maintenance schedules',
      icon: <Assessment fontSize="large" />,
      color: '#f44336',
    },
    {
      title: 'Open Tickets by City',
      description: 'Ticket distribution across all cities',
      icon: <BarChart fontSize="large" />,
      color: '#ff9800',
    },
    {
      title: 'Technician Workload',
      description: 'Current workload per technician',
      icon: <PieChart fontSize="large" />,
      color: '#2196f3',
    },
    {
      title: 'PM Compliance Report',
      description: 'Completion percentage by outlet',
      icon: <Timeline fontSize="large" />,
      color: '#4caf50',
    },
    {
      title: 'Asset Maintenance History',
      description: 'Complete audit trail per asset',
      icon: <TrendingUp fontSize="large" />,
      color: '#9c27b0',
    },
  ];

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} sx={{ mb: 3 }}>
        Reports & Analytics
      </Typography>

      <Grid container spacing={3}>
        {reports.map((report, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <Card
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                transition: 'transform 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 4,
                },
              }}
            >
              <CardContent sx={{ flexGrow: 1 }}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    mb: 2,
                    color: report.color,
                  }}
                >
                  {report.icon}
                </Box>
                <Typography variant="h6" align="center" gutterBottom fontWeight={600}>
                  {report.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" align="center">
                  {report.description}
                </Typography>
              </CardContent>
              <CardActions sx={{ justifyContent: 'center', pb: 2 }}>
                <Button variant="contained" sx={{ bgcolor: report.color }}>
                  View Report
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Paper sx={{ p: 3, mt: 4 }}>
        <Typography variant="h6" fontWeight={600} gutterBottom>
          Report Features
        </Typography>
        <Typography variant="body2" color="text.secondary" paragraph>
          • Filter by date range, city, zone, and outlet
        </Typography>
        <Typography variant="body2" color="text.secondary" paragraph>
          • Export to Excel, PDF, and CSV formats
        </Typography>
        <Typography variant="body2" color="text.secondary" paragraph>
          • Real-time data visualization with interactive charts
        </Typography>
        <Typography variant="body2" color="text.secondary">
          • Scheduled email reports for key stakeholders
        </Typography>
      </Paper>
    </Box>
  );
};

export default Reports;
