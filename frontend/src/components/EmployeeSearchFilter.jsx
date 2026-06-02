import { Box, Button, MenuItem, TextField } from '@mui/material';
import { EMPLOYEE_DEPARTMENTS, EMPLOYEE_STATUSES } from '../constants/employeeOptions';

export default function EmployeeSearchFilter({
  searchText,
  department,
  status,
  onSearchChange,
  onDepartmentChange,
  onStatusChange,
  onClear,
}) {
  return (
    <Box
      sx={{
        mb: 2,
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '2fr 1fr 1fr auto' },
        gap: 1.5,
        alignItems: 'center',
      }}
    >
      <TextField
        label="Search by Name/Email"
        value={searchText}
        onChange={(event) => onSearchChange(event.target.value)}
        fullWidth
      />

      <TextField
        label="Department"
        select
        value={department}
        onChange={(event) => onDepartmentChange(event.target.value)}
        fullWidth
      >
        <MenuItem value="">All</MenuItem>
        {EMPLOYEE_DEPARTMENTS.map((option) => (
          <MenuItem key={option} value={option}>
            {option}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        label="Status"
        select
        value={status}
        onChange={(event) => onStatusChange(event.target.value)}
        fullWidth
      >
        <MenuItem value="">All</MenuItem>
        {EMPLOYEE_STATUSES.map((option) => (
          <MenuItem key={option} value={option}>
            {option}
          </MenuItem>
        ))}
      </TextField>

      <Button
        variant="outlined"
        onClick={onClear}
        sx={{
          height: { xs: 40, md: 56 },
          borderColor: '#303030',
          color: '#303030',
          '&:hover': { borderColor: '#303030' },
        }}
      >
        Clear
      </Button>
    </Box>
  );
}
