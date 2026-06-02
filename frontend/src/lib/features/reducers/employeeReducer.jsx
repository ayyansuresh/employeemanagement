const initialState = {
  employees: [],
  pagination: {},
  loading: false,
  actionLoading: false,
  error: null,
};

const resolveEmployeeId = (employee) => employee?._id || employee?.id;

const employeeReducer = (state = initialState, action) => {
  switch (action.type) {
    case 'EMPLOYEE_REQUEST':
      return { ...state, loading: true, error: null };

    case 'EMPLOYEE_ACTION_REQUEST':
      return { ...state, actionLoading: true, error: null };

    case 'EMPLOYEE_LIST_SUCCESS':
      return {
        ...state,
        loading: false,
        error: null,
        employees: action?.payload?.data || [],
        pagination: action?.payload?.pagination || {},
      };

    case 'EMPLOYEE_ADD_SUCCESS': {
      const newEmployee = action?.payload?.data;
      if (!newEmployee) return { ...state, actionLoading: false };
      return {
        ...state,
        actionLoading: false,
        error: null,
        employees: [newEmployee, ...state.employees],
      };
    }

    case 'EMPLOYEE_UPDATE_SUCCESS': {
      const updatedEmployee = action?.payload?.data;
      const updatedId = resolveEmployeeId(updatedEmployee);

      return {
        ...state,
        actionLoading: false,
        error: null,
        employees: state.employees.map((employee) => {
          const currentId = resolveEmployeeId(employee);
          return currentId === updatedId ? updatedEmployee : employee;
        }),
      };
    }

    case 'EMPLOYEE_DELETE_SUCCESS': {
      const deletedId = action?.payload?.data?.id;
      return {
        ...state,
        actionLoading: false,
        error: null,
        employees: state.employees.filter((employee) => resolveEmployeeId(employee) !== deletedId),
      };
    }

    case 'EMPLOYEE_FAILURE':
      return {
        ...state,
        loading: false,
        actionLoading: false,
        error: action?.payload?.data || 'Something went wrong',
      };

    case 'EMPLOYEE_CLEAR_ERROR':
      return { ...state, error: null };

    default:
      return state;
  }
};

export default employeeReducer;
