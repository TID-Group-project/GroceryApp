// One item in the list: a checkbox, its name, and a delete button.
// A checked item stays in the list, struck through, with who bought it.
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Checkbox from "@mui/material/Checkbox";
import IconButton from "@mui/material/IconButton";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";

// props:
//   name      the name of the item
//   done      whether it is checked (bought)
//   boughtBy  the name of the person who bought it (if any)
//   onToggle  called when the checkbox is clicked, with the new value
//   onDelete  called when the delete button is clicked
function ItemRow({ name, done = false, boughtBy = "", onToggle, onDelete }) {
  return (
    <ListItem
      secondaryAction={
        // The delete button is always shown, even for items that are checked.
        <IconButton aria-label={`Delete ${name}`} onClick={onDelete}>
          <DeleteOutlinedIcon />
        </IconButton>
      }
    >
      <Checkbox
        edge="start"
        checked={done}
        onChange={(event) => onToggle(event.target.checked)}
        slotProps={{ input: { "aria-label": `Mark ${name} as bought` } }}
      />
      <ListItemText
        primary={done ? <s>{name}</s> : name}
        secondary={done && boughtBy ? `${boughtBy} bought it` : null}
        slotProps={{
          primary: { variant: "h4", noWrap: true },
          secondary: { variant: "caption" },
        }}
      />
    </ListItem>
  );
}

export default ItemRow;
