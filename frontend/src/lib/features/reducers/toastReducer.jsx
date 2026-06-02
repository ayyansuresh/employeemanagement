const initialState = {
  errors: {
    open: false,
    message: '',
    messageType: 'info',
  },
};

const toastReducer = (state = initialState, action) => {
  switch (action.type) {
    case 'SET_TOAST':
      return {
        ...state,
        errors: {
          open: Boolean(action?.payload?.data?.open),
          message: action?.payload?.data?.message || '',
          messageType: action?.payload?.data?.messageType || 'info',
        },
      };
    case 'ERROR':
      return {
        ...state,
        errors: {
          open: Boolean(action?.payload?.data?.open ?? true),
          message: action?.payload?.data?.message || 'Something went wrong',
          messageType: action?.payload?.data?.messageType || 'error',
        },
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        errors: {
          open: false,
          message: '',
          messageType: 'info',
        },
      };
    default:
      return state;
  }
};

export default toastReducer;