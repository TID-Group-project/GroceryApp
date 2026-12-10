// make a header for a list, with the list name and an edit button
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import LabeledIconButton from "../common/LabeledIconButton";

function ListHeader({ name, onEdit }) {
  return (
    <Stack direction="row" sx={{ alignItems: "center", gap: 1 }}>
      <Typography variant="h2" sx={{ flex: 1, minWidth: 0 }}>
        {name}
      </Typography>
      <LabeledIconButton
        icon={<EditOutlinedIcon />}
        label="Edit"
        circled={false}
        aria-label="Edit list"
        onClick={onEdit}
      />
    </Stack>
  );
}

export default ListHeader;
