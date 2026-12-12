// Field to add an item. While the user types, it shows recent items to pick from.
import { useState } from "react";
import Autocomplete from "@mui/material/Autocomplete";
import IconButton from "@mui/material/IconButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import AddIcon from "@mui/icons-material/Add";
import HistoryIcon from "@mui/icons-material/History";

const MAX_ITEM_NAME_LENGTH = 40; // a grocery name never needs more

function ItemInput({ onAdd, suggestions = [] }) {
  const [inputValue, setInputValue] = useState(""); // what the user typed
  const [error, setError] = useState("");

  function submit(text) {
    const name = (text ?? "").trim();
    if (name === "") {
      setError("Enter a name to add the item");
      return;
    }
    onAdd(name);
    setInputValue("");
    setError("");
  }

  return (
    <Stack spacing={1}>
      <Typography component="label" htmlFor="item-name" variant="caption">
        Add item
      </Typography>
      <Autocomplete
        id="item-name"
        freeSolo // the user may also type a new name
        disableClearable // no × button: our + takes its place, so MUI should not leave empty space for the ×
        openOnFocus // show the recent items as soon as the field is tapped
        options={suggestions}
        groupBy={() => "Recent items"} // the label above the list
        value={null}
        inputValue={inputValue}
        onInputChange={(event, value) => {
          setInputValue(value);
          setError("");
        }}
        // Enter on a typed name, or a tap on a suggestion
        onChange={(event, value) => {
          if (value) submit(value);
        }}
        renderOption={(props, option) => {
          const { key, ...optionProps } = props;
          return (
            <li key={key} {...optionProps}>
              <ListItemIcon>
                <HistoryIcon />
              </ListItemIcon>
              <ListItemText primary={option} />
            </li>
          );
        }}
        renderInput={(params) => {
          const { InputProps, slotProps, ...rest } = params;
          // the name of this setting changes between MUI versions
          const input = slotProps?.input ?? InputProps;
          return (
            <TextField
              {...rest}
              placeholder="Type or select an item…"
              error={Boolean(error)}
              helperText={error}
              slotProps={{
                ...slotProps,
                input: {
                  ...input,
                  endAdornment: (
                    <IconButton
                      aria-label="Add item"
                      onClick={() => submit(inputValue)}
                    >
                      <AddIcon color="primary" />
                    </IconButton>
                  ),
                },
                // the real <input>: keep what Autocomplete puts here, and add our limit
                htmlInput: {
                  ...slotProps?.htmlInput,
                  maxLength: MAX_ITEM_NAME_LENGTH,
                },
              }}
            />
          );
        }}
      />
    </Stack>
  );
}

export default ItemInput;
