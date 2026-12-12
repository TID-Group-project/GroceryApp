// Top navigation: "Back" on the left and, if onHome is given, "Home" on the right.
import Stack from "@mui/material/Stack";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import LabeledIconButton from "./LabeledIconButton";

function TopBar({ onBack, onHome }) {
  return (
    <Stack
      direction="row"
      sx={{ justifyContent: "space-between", alignItems: "center" }}
    >
      <LabeledIconButton
        icon={<ArrowBackIcon />}
        label="Back"
        onClick={onBack}
      />
      {onHome && (
        <LabeledIconButton
          icon={<HomeOutlinedIcon />}
          label="Home"
          onClick={onHome}
        />
      )}
    </Stack>
  );
}

export default TopBar;
