// Welcome screen: the first page for people who are not logged in.
// One main "Log in" button and a small "Create account" link,
// as in our tested wireframes (two equal buttons confused 2 of 4 participants).
import { Link as RouterLink, useNavigate } from "react-router-dom";
import Typography from "@mui/material/Typography";
import Link from "@mui/material/Link";
import Container from "@mui/material/Container";
import ShoppingBasketOutlinedIcon from "@mui/icons-material/ShoppingBasketOutlined";
import Button from "../components/common/Button.jsx";

function WelcomePage() {
  const navigate = useNavigate();

  return (
    <Container>
      {/* Placeholder: the app name and logo are not decided yet */}
      <ShoppingBasketOutlinedIcon color="primary" fontSize="large" />
      <Typography variant="h1">Grocery List</Typography>
      <Typography variant="body1" color="text.secondary">
        One grocery list for the whole household.
      </Typography>

      <Button fullWidth onClick={() => navigate("/login")}>
        Log in
      </Button>

      <Typography variant="body1">
        New here?{" "}
        <Link component={RouterLink} to="/register">
          Create account
        </Link>
      </Typography>
    </Container>
  );
}

export default WelcomePage;