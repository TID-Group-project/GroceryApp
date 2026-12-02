// Welcome screen: the first page.
// One main "Log in" button and a small "Create account" link.
import { Link as RouterLink, useNavigate } from "react-router-dom";
import Typography from "@mui/material/Typography";
import Link from "@mui/material/Link";
import Container from "@mui/material/Container";
import Button from "../components/common/Button.jsx";
import WeShop_Logo_dark from "../assets/WeShop_Logo_dark.svg";

function WelcomePage() {
  const navigate = useNavigate();

  return (
    <Container className="centered">
      <img src={WeShop_Logo_dark} alt="WeShop" width={160} />

      <Typography variant="body1" color="text.secondary">
        One grocery list, built together.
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
