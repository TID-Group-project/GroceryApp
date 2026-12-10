import Link from "@mui/material/Link";
import List from "@mui/material/List";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ItemRow from "./ItemRow";

function ItemSection({
  items,
  boughtByLabel,
  onToggle,
  onDelete,
  onClearBought,
}) {
  if (items.length === 0) {
    return (
      <Typography variant="body1" color="text.secondary">
        No items yet. Add your first one above.
      </Typography>
    );
  }

  const nothingBought = !items.some((item) => item.done);

  return (
    <>
      <Stack
        direction="row"
        sx={{ justifyContent: "space-between", alignItems: "center" }}
      >
        <Typography variant="caption" color="text.secondary">
          Items ({items.length})
        </Typography>
        <Link
          component="button"
          type="button"
          variant="button"
          underline="hover"
          disabled={nothingBought}
          onClick={onClearBought}
        >
          Clear bought
        </Link>
      </Stack>

      <List className="cards">
        {items.map((item) => (
          <ItemRow
            key={item.id}
            name={item.name}
            done={item.done}
            onToggle={(done) => onToggle(item.id, done)}
            onDelete={() => onDelete(item.id)}
            boughtBy={boughtByLabel(item)}
          />
        ))}
      </List>
    </>
  );
}

export default ItemSection;
