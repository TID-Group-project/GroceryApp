import ButtonBase from "@mui/material/ButtonBase";
import Typography from "@mui/material/Typography";
import { styled } from "@mui/material/styles";

// All the looks (size, border, colours, hover, focus) are in theme.js,
// under components.LabeledIconButton. This file only has the structure.
const Root = styled(ButtonBase, { name: "LabeledIconButton", slot: "Root" })(
  {},
);
const Circle = styled("span", { name: "LabeledIconButton", slot: "Circle" })(
  {},
);

//   icon     the icon element, e.g. <PersonAddOutlinedIcon />
//   label    short text shown under the icon (also the accessible name)
//   circled  true (default) = icon inside an outlined circle; false = plain icon + label
function LabeledIconButton({ icon, label, circled = true, ...props }) {
  return (
    <Root className="LabeledIconButton-root" {...props}>
      <Circle ownerState={{ circled }}>{icon}</Circle>
      <Typography variant="caption">{label}</Typography>
    </Root>
  );
}

export default LabeledIconButton;
