// Shows an error, or "Loading…" while loading. Shows nothing when all is fine.
import Alert from "@mui/material/Alert";
import Typography from "@mui/material/Typography";

function PageStatus({ loading = false, error = "", loadingText = "Loading…" }) {
  if (error) return <Alert severity="error">{error}</Alert>;
  if (loading) return <Typography variant="body1">{loadingText}</Typography>;
  return null;
}

export default PageStatus;
