import { Box, CircularProgress } from '@mui/material';

export default function Loader({ size = 24, color = 'inherit', center = false }) {
  const spinner = <CircularProgress size={size} sx={{ color }} />;

  if (center) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {spinner}
      </Box>
    );
  }

  return spinner;
}
