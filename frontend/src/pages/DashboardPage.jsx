import { useEffect, useState } from 'react';
import { Box, Paper, Typography } from '@mui/material';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useDispatch } from 'react-redux';
import { useAuth } from '../context/AuthContext';
import AppShell from '../components/AppShell';
import Loader from '../components/Loader';
import { getEmployeeAnalytics } from '../lib/features/actions/employeeAction';

const chartPalette = ['#303030', '#595959', '#7d7d7d', '#9e9e9e', '#bdbdbd'];

const initialAnalytics = {
  cards: {
    totalEmployees: 0,
    activeEmployees: 0,
    inactiveEmployees: 0,
  },
  charts: {
    departmentWiseCount: [],
    monthlyJoinedEmployees: [],
    employeeStatusDistribution: [],
  },
};

export default function DashboardPage() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(initialAnalytics);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setIsLoading(true);
      const response = await dispatch(getEmployeeAnalytics());
      console.log('Analytics Response:', response);
      if (response?.success) {
        setAnalytics(response.data || initialAnalytics);
      }
      setIsLoading(false);
    };

    fetchAnalytics();
  }, [dispatch]);

  const cards = analytics?.cards || initialAnalytics.cards;
  const charts = analytics?.charts || initialAnalytics.charts;
  const departmentChart = charts.departmentWiseCount || [];
  const statusChart = charts.employeeStatusDistribution || [];
  const monthlyChart = charts.monthlyJoinedEmployees || [];

  return (
    <AppShell>
    

      {isLoading ? (
        <Paper
          elevation={0}
          sx={{
            border: '1px solid #303030',
            borderRadius: 3,
            p: 4,
            minHeight: 260,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Loader size={32} color="#303030" />
        </Paper>
      ) : (
        <>
          <Paper elevation={0} sx={{ border: '1px solid #303030', borderRadius: 3, p: 3, mb: 3 }}>
            <Typography variant="h6" color="#303030" fontWeight={700} mb={2}>
              Quick Summary
            </Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3,1fr)' }, gap: 2 }}>
              <Paper elevation={0} sx={{ border: '1px solid #303030', p: 2, borderRadius: 2 }}>
                <Typography color="#303030" fontWeight={700}>
                  Total Employees
                </Typography>
                <Typography color="#303030" variant="h4" fontWeight={800}>
                  {cards.totalEmployees}
                </Typography>
              </Paper>
              <Paper elevation={0} sx={{ border: '1px solid #303030', p: 2, borderRadius: 2 }}>
                <Typography color="#303030" fontWeight={700}>
                  Active Employees
                </Typography>
                <Typography color="#303030" variant="h4" fontWeight={800}>
                  {cards.activeEmployees}
                </Typography>
              </Paper>
              <Paper elevation={0} sx={{ border: '1px solid #303030', p: 2, borderRadius: 2 }}>
                <Typography color="#303030" fontWeight={700}>
                  Inactive Employees
                </Typography>
                <Typography color="#303030" variant="h4" fontWeight={800}>
                  {cards.inactiveEmployees}
                </Typography>
              </Paper>
            </Box>
          </Paper>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' }, gap: 3 }}>
            <Paper elevation={0} sx={{ border: '1px solid #303030', borderRadius: 3, p: 2.5 }}>
              <Typography color="#303030" fontWeight={700} mb={2}>
                Department-wise Count
              </Typography>
              <Box sx={{ width: '100%', height: 280 }}>
                {departmentChart.length > 0 ? (
                  <ResponsiveContainer>
                    <BarChart data={departmentChart}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#303030" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Typography color="#6f6f6f">No department data available</Typography>
                  </Box>
                )}
              </Box>
            </Paper>

            <Paper elevation={0} sx={{ border: '1px solid #303030', borderRadius: 3, p: 2.5 }}>
              <Typography color="#303030" fontWeight={700} mb={2}>
                Employee Status Distribution
              </Typography>
              <Box sx={{ width: '100%', height: 280 }}>
                {statusChart.length > 0 ? (
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={statusChart}
                        dataKey="value"
                        nameKey="label"
                        cx="50%"
                        cy="50%"
                        outerRadius={90}
                        label
                      >
                        {statusChart.map((entry, index) => (
                          <Cell key={`${entry.label}-${index}`} fill={chartPalette[index % chartPalette.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Typography color="#6f6f6f">No status data available</Typography>
                  </Box>
                )}
              </Box>
            </Paper>

            <Paper
              elevation={0}
              sx={{ border: '1px solid #303030', borderRadius: 3, p: 2.5, gridColumn: { xs: 'auto', lg: '1 / span 2' } }}
            >
              <Typography color="#303030" fontWeight={700} mb={2}>
                Monthly Joined Employees
              </Typography>
              <Box sx={{ width: '100%', height: 320 }}>
                {monthlyChart.length > 0 ? (
                  <ResponsiveContainer>
                    <BarChart data={monthlyChart}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#303030" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Typography color="#6f6f6f">No monthly joining data available</Typography>
                  </Box>
                )}
              </Box>
            </Paper>
          </Box>
        </>
      )}
    </AppShell>
  );
}
