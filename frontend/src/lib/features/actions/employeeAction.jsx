import axiosClient from '../../axiosClient';

const getErrorMessage = (error, fallback = 'Something went wrong') => {
    return (
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        fallback
    );
};

const dispatchToastAndAutoClear = (dispatch, message, messageType = 'error') => {
    dispatch({
        type: 'ERROR',
        payload: { data: { open: true, message, messageType } },
    });

    setTimeout(() => {
        dispatch({ type: 'CLEAR_ERROR' });
    }, 3000);
};

const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const defaultAnalyticsData = {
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

const normalizeAnalyticsResponse = (data) => {
    if (!data || typeof data !== 'object') {
        return defaultAnalyticsData;
    }

    const cards = data.cards || {};
    const charts = data.charts || {};

    return {
        cards: {
            totalEmployees: Number(cards.totalEmployees) || 0,
            activeEmployees: Number(cards.activeEmployees) || 0,
            inactiveEmployees: Number(cards.inactiveEmployees) || 0,
        },
        charts: {
            departmentWiseCount: Array.isArray(charts.departmentWiseCount)
                ? charts.departmentWiseCount
                : [],
            monthlyJoinedEmployees: Array.isArray(charts.monthlyJoinedEmployees)
                ? charts.monthlyJoinedEmployees
                : [],
            employeeStatusDistribution: Array.isArray(charts.employeeStatusDistribution)
                ? charts.employeeStatusDistribution
                : [],
        },
    };
};

const buildAnalyticsFromEmployees = (employees = []) => {
    const list = Array.isArray(employees) ? employees : [];
    const totalEmployees = list.length;
    const activeEmployees = list.filter((employee) => employee?.status === 'Active').length;
    const inactiveEmployees = totalEmployees - activeEmployees;

    const departmentCounter = {};
    const statusCounter = {};
    const monthlyCounter = {};

    list.forEach((employee) => {
        const department = employee?.department || 'Unknown';
        departmentCounter[department] = (departmentCounter[department] || 0) + 1;

        const status = employee?.status || 'Unknown';
        statusCounter[status] = (statusCounter[status] || 0) + 1;

        const joiningDate = employee?.joiningDate ? new Date(employee.joiningDate) : null;
        if (joiningDate && !Number.isNaN(joiningDate.getTime())) {
            const year = joiningDate.getFullYear();
            const month = joiningDate.getMonth() + 1;
            const monthlyKey = `${year}-${month}`;
            monthlyCounter[monthlyKey] = (monthlyCounter[monthlyKey] || 0) + 1;
        }
    });

    const departmentWiseCount = Object.keys(departmentCounter)
        .map((label) => ({ label, value: departmentCounter[label] }))
        .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label));

    const employeeStatusDistribution = Object.keys(statusCounter)
        .map((label) => ({ label, value: statusCounter[label] }))
        .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label));

    const monthlyJoinedEmployees = Object.keys(monthlyCounter)
        .map((key) => {
            const [yearStr, monthStr] = key.split('-');
            const year = Number(yearStr);
            const month = Number(monthStr);
            return {
                label: `${monthLabels[month - 1] || 'Jan'} ${year}`,
                value: monthlyCounter[key],
                year,
                month,
            };
        })
        .sort((a, b) => a.year - b.year || a.month - b.month);

    return {
        cards: {
            totalEmployees,
            activeEmployees,
            inactiveEmployees,
        },
        charts: {
            departmentWiseCount,
            monthlyJoinedEmployees,
            employeeStatusDistribution,
        },
    };
};

export function clearToastMessage() {
    return async (dispatch) => {
        dispatch({ type: 'CLEAR_ERROR' });
    };
}

export function getAllEmployees(params = {}) {
    return async (dispatch) => {
        dispatch({ type: 'EMPLOYEE_REQUEST' });
        try {
            const payload = {
                page: params.page || 1,
                limit: params.limit || 5,
                search: params.search || '',
                department: params.department || '',
                status: params.status || '',
            };

            const response = await axiosClient.post('/api/employees/filter', payload);

            dispatch({
                type: 'EMPLOYEE_LIST_SUCCESS',
                payload: {
                    data: response?.data?.data || [],
                    pagination: response?.data?.pagination || {},
                },
            });

            return {
                success: true,
                data: response?.data?.data || [],
                pagination: response?.data?.pagination || {},
            };
        } catch (error) {
            const message = getErrorMessage(error, 'Failed to fetch employees');
            dispatch({ type: 'EMPLOYEE_FAILURE', payload: { data: message } });
            dispatchToastAndAutoClear(dispatch, message, 'error');
            return { success: false, message };
        }
    };
}

export function addEmployee(employeePayload) {
    return async (dispatch) => {
        dispatch({ type: 'EMPLOYEE_ACTION_REQUEST' });
        try {
            const response = await axiosClient.post('/api/employees/addemployee', employeePayload);

            dispatch({
                type: 'EMPLOYEE_ADD_SUCCESS',
                payload: { data: response?.data?.data },
            });

            dispatchToastAndAutoClear(dispatch, 'Employee created successfully', 'success');
            return { success: true, data: response?.data?.data };
        } catch (error) {
            const message = getErrorMessage(error, 'Failed to add employee');
            dispatch({ type: 'EMPLOYEE_FAILURE', payload: { data: message } });
            dispatchToastAndAutoClear(dispatch, message, 'error');
            return { success: false, message };
        }
    };
}

export function updateEmployee(employeeId, employeePayload) {
    return async (dispatch) => {
        dispatch({ type: 'EMPLOYEE_ACTION_REQUEST' });
        try {
            const response = await axiosClient.put(
                `/api/employees/updateemployee/${employeeId}`,
                employeePayload
            );

            dispatch({
                type: 'EMPLOYEE_UPDATE_SUCCESS',
                payload: { data: response?.data?.data },
            });

            dispatchToastAndAutoClear(dispatch, 'Employee updated successfully', 'success');
            return { success: true, data: response?.data?.data };
        } catch (error) {
            const message = getErrorMessage(error, 'Failed to update employee');
            dispatch({ type: 'EMPLOYEE_FAILURE', payload: { data: message } });
            dispatchToastAndAutoClear(dispatch, message, 'error');
            return { success: false, message };
        }
    };
}

export function deleteEmployee(employeeId) {
    return async (dispatch) => {
        dispatch({ type: 'EMPLOYEE_ACTION_REQUEST' });
        try {
            await axiosClient.delete(`/api/employees/deleteemployee/${employeeId}`);

            dispatch({
                type: 'EMPLOYEE_DELETE_SUCCESS',
                payload: { data: { id: employeeId } },
            });

            dispatchToastAndAutoClear(dispatch, 'Employee deleted successfully', 'success');
            return { success: true };
        } catch (error) {
            const message = getErrorMessage(error, 'Failed to delete employee');
            dispatch({ type: 'EMPLOYEE_FAILURE', payload: { data: message } });
            dispatchToastAndAutoClear(dispatch, message, 'error');
            return { success: false, message };
        }
    };
}

export function getEmployeeAnalytics() {
    return async (dispatch) => {
        try {
            const response = await axiosClient.get('/api/employees/analytics');

            return {
                success: true,
                data: normalizeAnalyticsResponse(response?.data?.data),
            };
        } catch (error) {
            try {
                const fallbackResponse = await axiosClient.post('/api/employees/filter', {
                    page: 1,
                    limit: 5000,
                    search: '',
                    department: '',
                    status: '',
                });

                const fallbackData = buildAnalyticsFromEmployees(fallbackResponse?.data?.data || []);
                return { success: true, data: fallbackData };
            } catch (fallbackError) {
                const message = getErrorMessage(fallbackError, 'Failed to fetch analytics');
                dispatchToastAndAutoClear(dispatch, message, 'error');
                return { success: false, message };
            }
        }
    };
}

