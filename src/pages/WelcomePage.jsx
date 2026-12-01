// Welcome screen: the first page for people who are not logged in.
// One main "Log in" button and a small "Create account" link,
// as in our tested wireframes (two equal buttons confused 2 of 4 participants).
import { Link as RouterLink, useNavigate } from "react-router-dom";
import Typography from "@mui/material/Typography";
import Link from "@mui/material/Link";
import Container from "@mui/material/Container";
//import ShoppingBasketOutlinedIcon from "@mui/icons-material/ShoppingBasketOutlined";// not using anymore after adding logo
import Button from "../components/common/Button.jsx";
import WeShop_Logo_dark from "../assets/WeShop_Logo_dark.svg";

function WelcomePage() {
  const navigate = useNavigate();

  return (
    <Container className="centered">
      {/* app name and logo*/}
      <img src={WeShop_Logo_dark} alt="WeShop" width={160} />

      {/*subtitle */}
      <Typography variant="body1" color="text.secondary">
        One grocery list, built together.
      </Typography>

      {/* Log in button */}
      <Button fullWidth onClick={() => navigate("/login")}>
        Log in
      </Button>

      {/* Create account link */}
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
