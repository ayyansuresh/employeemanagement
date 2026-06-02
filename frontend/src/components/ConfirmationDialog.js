import { Dialog, DialogTitle, DialogContent, DialogActions, Button, DialogContentText, Typography, Stack } from '@mui/material';

function ConfirmationDialog({
  open,
  onClose,
  onConfirm,
  messageText,
}) {
  return (
    <Dialog maxWidth="xs" fullWidth open={open} onClose={onClose} aria-labelledby="form-dialog-title">
      {open && (
        <>
          <DialogTitle id="form-dialog-title">
            {messageText?.heading}
          </DialogTitle>
          <DialogContent>
            <Stack spacing={3}>
              <DialogContentText>
                <Typography variant="body2" component="span">
                  {messageText?.text}
                </Typography>
              </DialogContentText>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ pr: 2.5 }}>
            <Button
              variant="contained"
              size="small"
              onClick={onConfirm}
              sx={{ bgcolor: '#303030', color: '#ffffff', '&:hover': { bgcolor: '#303030' } }}
            >
              Confirm
            </Button>
            <Button sx={{ color: '#303030' }} onClick={onClose}>
              Cancel
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}

export default ConfirmationDialog;
