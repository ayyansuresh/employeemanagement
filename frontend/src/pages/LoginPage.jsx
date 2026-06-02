import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  Box,
  Button,
  IconButton,
  InputAdornment,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import { Visibility, VisibilityOff, PeopleAlt } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import ToastMessage from '../components/ToastMessage';
import axiosClient from '../lib/axiosClient';

const validationSchema = Yup.object({
  email: Yup.string()
    .email('Enter a valid email address')
    .required('Email is required'),
  password: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
});

async function loginApi(email, password) {
  try {
    const { data } = await axiosClient.post('/api/auth/login', {
      email,
      password,
    });
    return data;
  } catch (error) {
    const message =
      error?.response?.data?.message ||
      error?.response?.data?.detail ||
      'Invalid email or password';
    throw new Error(message);
  }
}

export default function LoginPage() {
    
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';
  const [showPassword, setShowPassword] = useState(false);
  const [toast, setToast] = useState({ open: false, message: '', messageType: 'error' });

  const formik = useFormik({
    initialValues: { email: 'admin@gmail.com', password: 'admin123' },
    validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const { token, user } = await loginApi(values.email, values.password);
        
        login(token, user);
        navigate(from, { replace: true });
      } catch (err) {
        setToast({
          open: true,
          message: err.message || 'Login failed. Please try again.',
          messageType: 'error',
        });
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#f0f2f5',
        position: 'relative',
        px: 2,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          width: '100%',
          maxWidth: 420,
          mx: 2,
          borderRadius: 4,
          p: { xs: 4, sm: 5 },
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 1.5,        
        }}
      >
        {/* Logo */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
          <PeopleAlt sx={{ fontSize: 30, color: '#303030' }} />
          <Typography variant="h6" fontWeight={800} color="#303030" letterSpacing={-0.5}>
            Employee Management
          </Typography>
        </Box>

        <Typography variant="h6" fontWeight={600} color="#303030" sx={{ mt: 0.5 }}>
          Hi, Welcome Back
        </Typography>

        <ToastMessage
          open={toast.open}
          message={toast.message}
          messageType={toast.messageType}
          onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        />

        {/* Form */}
        <Box
          component="form"
          onSubmit={formik.handleSubmit}
          noValidate
          sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}
        >
          <TextField
            id="email"
            name="email"
            label="Email Address"
            type="email"
            autoComplete="email"
            autoFocus
            fullWidth
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.email && Boolean(formik.errors.email)}
            helperText={formik.touched.email && formik.errors.email}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                bgcolor: '#f7f8fa',
                '& fieldset': { borderColor: '#e0e0e0' },
                '&:hover fieldset': { borderColor: '#999' },
                '&.Mui-focused fieldset': { borderColor: '#303030', borderWidth: 2 },
              },
              '& .MuiInputLabel-root.Mui-focused': { color: '#303030' },
            }}
          />

          <TextField
            id="password"
            name="password"
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            fullWidth
            value={formik.values.password}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.password && Boolean(formik.errors.password)}
            helperText={formik.touched.password && formik.errors.password}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label="toggle password visibility"
                    onClick={() => setShowPassword((v) => !v)}
                    edge="end"
                    sx={{ color: '#666' }}
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                bgcolor: '#f7f8fa',
                '& fieldset': { borderColor: '#e0e0e0' },
                '&:hover fieldset': { borderColor: '#999' },
                '&.Mui-focused fieldset': { borderColor: '#303030', borderWidth: 2 },
              },
              '& .MuiInputLabel-root.Mui-focused': { color: '#303030' },
            }}
          />

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: -1 }}>
            <Typography
              variant="body2"
              sx={{
                color: '#303030',
                fontWeight: 600,
                cursor: 'pointer',
                '&:hover': { textDecoration: 'underline' },
              }}
            >
              Forgot Password?
            </Typography>
          </Box>

          <Button
            type="submit"
            fullWidth
            variant="contained"
            disabled={formik.isSubmitting}
            sx={{
              py: 1.5,
              bgcolor: '#303030',
              color: '#fff',
              '&:hover': { bgcolor: '#303030' },
              '&.Mui-disabled': { bgcolor: '#bbb', color: '#fff' },
              fontWeight: 700,
              fontSize: '1rem',
              borderRadius: 2,
              boxShadow: 'none',
              letterSpacing: 0.5,
            }}
          >
            {formik.isSubmitting ? (
              <Loader size={22} color="#fff" />
            ) : (
              'Sign In'
            )}
          </Button>
        </Box>
      </Paper>

      <Typography
        variant="caption"
        color="#999"
        sx={{ position: 'absolute', bottom: 16, textAlign: 'center' }}
      >
        Powered by © Employee Management System
      </Typography>
    </Box>
  );
}
