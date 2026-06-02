import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  MenuItem,
} from '@mui/material';
import { AddOutlined, DeleteOutlined, EditOutlined } from '@mui/icons-material';
import { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import moment from 'moment-timezone';
import { useDispatch, useSelector } from 'react-redux';
import AppShell from '../components/AppShell';
import ConfirmationDialog from '../components/ConfirmationDialog.jsx';
import ToastMessage from '../components/ToastMessage';
import Loader from '../components/Loader';
import EmployeeSearchFilter from '../components/EmployeeSearchFilter';
import {
  EMPLOYEE_DEPARTMENTS,
  EMPLOYEE_DESIGNATIONS,
  EMPLOYEE_STATUSES,
} from '../constants/employeeOptions';
import {
  addEmployee,
  clearToastMessage,
  deleteEmployee,
  getAllEmployees,
  updateEmployee,
} from '../lib/features/actions/employeeAction';

function getCurrentDateForInput() {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

function getEmptyEmployee() {
  return {
    employeeName: '',
    email: '',
    department: '',
    designation: '',
    status: 'Active',
    joiningDate: getCurrentDateForInput(),
  };
}

const employeeValidationSchema = Yup.object({
  employeeName: Yup.string().trim().required('Employee Name is required'),
  email: Yup.string().email('Enter a valid email').required('Email is required'),
  department: Yup.string().oneOf(EMPLOYEE_DEPARTMENTS).required('Department is required'),
  designation: Yup.string().oneOf(EMPLOYEE_DESIGNATIONS).required('Designation is required'),
  status: Yup.string().oneOf(EMPLOYEE_STATUSES).required('Status is required'),
  joiningDate: Yup.string().required('Joining Date is required'),
});

function formatDateForInput(dateValue) {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

function mapApiEmployee(employee) {
  const joiningDateValue = formatDateForInput(employee.joiningDate);
  const joiningDateDisplay = employee.joiningDate
    ? moment(employee.joiningDate).tz('Asia/Kolkata').format('DD-MM-YYYY')
    : '';

  return {
    id: employee._id,
    employeeName: employee.employeeName || '',
    email: employee.email || '',
    department: employee.department || '',
    designation: employee.designation || '',
    status: employee.status || 'Active',
    joiningDate: joiningDateValue,
    joiningDateDisplay,
  };
}

export default function EmployeesPage() {
    
  const dispatch = useDispatch();
  const employeeState = useSelector((state) => state.employee);
  const toast = useSelector((state) => state.error.errors);

  const employees = (employeeState?.employees || []).map(mapApiEmployee);
  const pagination = {
    page: employeeState?.pagination?.page || 1,
    limit: employeeState?.pagination?.limit || 5,
    totalRecords: employeeState?.pagination?.totalRecords || 0,
    totalPages: employeeState?.pagination?.totalPages || 1,
  };
  const isLoading = employeeState?.loading || false;

  const [currentPage, setCurrentPage] = useState(1);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formMode, setFormMode] = useState('create');
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const fetchEmployees = async (pageNumber = currentPage) => {
    const response = await dispatch(
      getAllEmployees({
        page: pageNumber,
        limit: pagination.limit,
        search: searchText,
        department: departmentFilter,
        status: statusFilter,
      })
    );

    if (!response?.success) {
      return;
    }
  };

  useEffect(() => {
    fetchEmployees(currentPage);
  }, [currentPage, searchText, departmentFilter, statusFilter]);

  const formik = useFormik({
    initialValues: getEmptyEmployee(),
    validationSchema: employeeValidationSchema,
    onSubmit: async (values) => {
      setIsSaving(true);
      setFormError('');

      try {
        const payload = {
          employeeName: values.employeeName,
          email: values.email,
          department: values.department,
          designation: values.designation,
          status: values.status,
          joiningDate: values.joiningDate,
        };

        let response;
        if (formMode === 'create') {
          response = await dispatch(addEmployee(payload));
        } else {
          response = await dispatch(updateEmployee(editingId, payload));
        }

        if (response?.success) {
          closeDialog();
          await fetchEmployees(currentPage);
        } else {
          setFormError(response?.message || 'Failed to save employee.');
        }
      } catch (error) {
        setFormError(error?.message || 'Something went wrong while saving employee.');
      } finally {
        setIsSaving(false);
      }
    },
  });

  const handleFirstPage = () => {
    setCurrentPage(1);
  };

  const handlePreviousPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(prev + 1, pagination.totalPages || 1));
  };

  const handleLastPage = () => {
    setCurrentPage(pagination.totalPages || 1);
  };

  const openCreateDialog = () => {
    setFormMode('create');
    setEditingId(null);
    formik.resetForm({ values: getEmptyEmployee() });
    setFormError('');
    setDialogOpen(true);
  };

  const openEditDialog = (employee) => {
    setFormMode('edit');
    setEditingId(employee.id);
    formik.resetForm({
      values: {
        employeeName: employee.employeeName || '',
        email: employee.email || '',
        department: employee.department || '',
        designation: employee.designation || '',
        status: employee.status || 'Active',
        joiningDate: employee.joiningDate || '',
      },
    });
    setFormError('');
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingId(null);
    formik.resetForm({ values: getEmptyEmployee() });
    setFormError('');
  };

  const handleDeleteEmployee = async (employeeId) => {
    setIsDeleting(true);
    const response = await dispatch(deleteEmployee(employeeId));
    if (response?.success) {
      await fetchEmployees(currentPage);
    }
    setIsDeleting(false);
  };

  const openDeleteDialog = (employee) => {
    setEmployeeToDelete(employee);
    setDeleteDialogOpen(true);
  };

  const closeDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setEmployeeToDelete(null);
  };

  const confirmDeleteEmployee = () => {
    if (employeeToDelete) {
      handleDeleteEmployee(employeeToDelete.id);
    }
    closeDeleteDialog();
  };

  return (
    <AppShell>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4" fontWeight={700} color="#303030">
          Employee Listing
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddOutlined />}
          onClick={openCreateDialog}
          sx={{
            bgcolor: '#303030',
            color: '#ffffff',
            '&:hover': { bgcolor: '#303030' },
            borderRadius: 2,
          }}
        >
          Add Employee
        </Button>
      </Box>

      <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #303030', borderRadius: 3 }}>
        <Box sx={{ p: 2, pb: 0 }}>
          <EmployeeSearchFilter
            searchText={searchText}
            department={departmentFilter}
            status={statusFilter}
            onSearchChange={(value) => {
              setCurrentPage(1);
              setSearchText(value);
            }}
            onDepartmentChange={(value) => {
              setCurrentPage(1);
              setDepartmentFilter(value);
            }}
            onStatusChange={(value) => {
              setCurrentPage(1);
              setStatusFilter(value);
            }}
            onClear={() => {
              setCurrentPage(1);
              setSearchText('');
              setDepartmentFilter('');
              setStatusFilter('');
            }}
          />
        </Box>

        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: '#303030' }}>
              <TableCell sx={{ color: '#ffffff', fontWeight: 700 }}>Employee Name</TableCell>
              <TableCell sx={{ color: '#ffffff', fontWeight: 700 }}>Email</TableCell>
              <TableCell sx={{ color: '#ffffff', fontWeight: 700 }}>Department</TableCell>
              <TableCell sx={{ color: '#ffffff', fontWeight: 700 }}>Designation</TableCell>
              <TableCell sx={{ color: '#ffffff', fontWeight: 700 }}>Status</TableCell>
              <TableCell sx={{ color: '#ffffff', fontWeight: 700 }}>Joining Date</TableCell>
              <TableCell sx={{ color: '#ffffff', fontWeight: 700, width: 140 }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={7} sx={{ py: 4 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                    <Loader size={30} color="#303030" />
                  </Box>
                </TableCell>
              </TableRow>
            )}
            {employees.map((employee) => (
              <TableRow key={employee.id}>
                <TableCell sx={{ color: '#303030' }}>{employee.employeeName}</TableCell>
                <TableCell sx={{ color: '#303030' }}>{employee.email}</TableCell>
                <TableCell sx={{ color: '#303030' }}>{employee.department}</TableCell>
                <TableCell sx={{ color: '#303030' }}>{employee.designation}</TableCell>
                <TableCell sx={{ color: '#303030' }}>{employee.status}</TableCell>
                <TableCell sx={{ color: '#303030' }}>
                  {employee.joiningDateDisplay || employee.joiningDate}
                </TableCell>
                <TableCell>
                  <IconButton onClick={() => openEditDialog(employee)}>
                    <EditOutlined sx={{ color: '#303030' }} />
                  </IconButton>
                  <IconButton onClick={() => openDeleteDialog(employee)} disabled={isDeleting}>
                    <DeleteOutlined sx={{ color: '#303030' }} />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {!isLoading && employees.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} sx={{ textAlign: 'center', color: '#303030', py: 3 }}>
                  No employees found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Box
        sx={{
          mt: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          flexWrap: 'wrap',
        }}
      >
        <Typography sx={{ color: '#303030', fontWeight: 600 }}>
          Page {pagination.page} of {pagination.totalPages} | Total Records: {pagination.totalRecords}
        </Typography>

        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            onClick={handleFirstPage}
            disabled={pagination.page <= 1 || isLoading}
            sx={{ borderColor: '#303030', color: '#303030' }}
          >
            First
          </Button>
          <Button
            variant="outlined"
            onClick={handlePreviousPage}
            disabled={pagination.page <= 1 || isLoading}
            sx={{ borderColor: '#303030', color: '#303030' }}
          >
            Prev
          </Button>
          <Button
            variant="outlined"
            onClick={handleNextPage}
            disabled={pagination.page >= pagination.totalPages || isLoading}
            sx={{ borderColor: '#303030', color: '#303030' }}
          >
            Next
          </Button>
          <Button
            variant="outlined"
            onClick={handleLastPage}
            disabled={pagination.page >= pagination.totalPages || isLoading}
            sx={{ borderColor: '#303030', color: '#303030' }}
          >
            Last
          </Button>
        </Box>
      </Box>

      <Dialog open={dialogOpen} onClose={closeDialog} fullWidth maxWidth="sm">
        <DialogTitle sx={{ color: '#303030', fontWeight: 700 }}>
          {formMode === 'create' ? 'Create Employee' : 'Edit Employee'}
        </DialogTitle>
        <DialogContent>
          <Box
            component="form"
            onSubmit={formik.handleSubmit}
            sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2, mt: 1 }}
          >
            <TextField
              name="employeeName"
              label="Employee Name"
              value={formik.values.employeeName}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.employeeName && Boolean(formik.errors.employeeName)}
              helperText={formik.touched.employeeName && formik.errors.employeeName}
              fullWidth
            />
            <TextField
              name="email"
              label="Email"
              type="email"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.email && Boolean(formik.errors.email)}
              helperText={formik.touched.email && formik.errors.email}
              fullWidth
            />
            <TextField
              name="department"
              label="Department"
              select
              value={formik.values.department}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.department && Boolean(formik.errors.department)}
              helperText={formik.touched.department && formik.errors.department}
              fullWidth
            >
              {EMPLOYEE_DEPARTMENTS.map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              name="designation"
              label="Designation"
              select
              value={formik.values.designation}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.designation && Boolean(formik.errors.designation)}
              helperText={formik.touched.designation && formik.errors.designation}
              fullWidth
            >
              {EMPLOYEE_DESIGNATIONS.map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              name="status"
              label="Status"
              select
              value={formik.values.status}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.status && Boolean(formik.errors.status)}
              helperText={formik.touched.status && formik.errors.status}
              fullWidth
            >
              {EMPLOYEE_STATUSES.map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              name="joiningDate"
              label="Joining Date"
              type="date"
              value={formik.values.joiningDate}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.joiningDate && Boolean(formik.errors.joiningDate)}
              helperText={formik.touched.joiningDate && formik.errors.joiningDate}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          </Box>
          {formError && (
            <Typography sx={{ color: '#303030', mt: 2, fontWeight: 600 }}>{formError}</Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={closeDialog} sx={{ color: '#303030' }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={formik.submitForm}
            disabled={isSaving}
            sx={{ bgcolor: '#303030', color: '#ffffff', '&:hover': { bgcolor: '#303030' } }}
          >
            {isSaving ? <Loader size={20} color="#ffffff" /> : formMode === 'create' ? 'Create' : 'Update'}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmationDialog
        open={deleteDialogOpen}
        onClose={closeDeleteDialog}
        onConfirm={confirmDeleteEmployee}
        messageText={{
          heading: 'Delete Employee',
          text: `Are you sure you want to delete ${employeeToDelete?.employeeName || 'this employee'}?`,
        }}
      />

      <ToastMessage
        open={toast.open}
        message={toast.message}
        messageType={toast.messageType}
        onClose={() => dispatch(clearToastMessage())}
      />
    </AppShell>
  );
}
