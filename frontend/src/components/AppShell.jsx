import { Box, Button, List, ListItemButton, ListItemIcon, ListItemText, Typography } from '@mui/material';
import { LogoutOutlined, HomeOutlined, PeopleAltOutlined } from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const menuItems = [
  { label: 'Dashboard', path: '/dashboard', icon: <HomeOutlined /> },
  { label: 'Employees', path: '/employees', icon: <PeopleAltOutlined /> },
];

export default function AppShell({ children }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#ffffff', display: 'flex' }}>
      <Box
        sx={{
          width: 260,
          borderRight: '1px solid #303030',
          bgcolor: '#ffffff',
          color: '#303030',
          display: 'flex',
          flexDirection: 'column',
          px: 1,
          py: 1,
        }}
      >
        <Typography variant="h6" fontWeight={800} sx={{ mb: 3 }}>
          Employee Management
        </Typography>

        <List sx={{ p: 0, flexGrow: 1 }}>
          {menuItems.map((item) => {
            const selected = location.pathname === item.path;
            return (
              <ListItemButton
                key={item.label}
                selected={selected}
                onClick={() => navigate(item.path)}
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  color: '#303030',
                  '&.Mui-selected': {
                    bgcolor: '#303030',
                    color: '#ffffff',
                  },
                  '&.Mui-selected .MuiListItemIcon-root': {
                    color: '#ffffff',
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 36, color: '#303030' }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            );
          })}
        </List>

        <Button
          variant="outlined"
          startIcon={<LogoutOutlined />}
          onClick={handleLogout}
          sx={{
            borderColor: '#303030',
            color: '#303030',
            borderRadius: 2,
            py: 1,
            '&:hover': {
              borderColor: '#303030',
              bgcolor: '#303030',
              color: '#ffffff',
            },
          }}
        >
          Logout
        </Button>
      </Box>

      <Box sx={{ flexGrow: 1, bgcolor: '#ffffff', p: { xs: 2, sm: 4 } }}>{children}</Box>
    </Box>
  );
}
