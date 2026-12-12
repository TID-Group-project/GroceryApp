// Muted text for a screen or section with nothing in it yet.
import Typography from "@mui/material/Typography";

function EmptyState({ children }) {
  return (
    <Typography variant="body1" color="text.secondary">
      {children}
    </Typography>
  );
}

export default EmptyState;
