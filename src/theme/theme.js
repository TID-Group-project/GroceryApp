import { createTheme } from "@mui/material/styles";
import { tokens } from "./tokens";

const { color, space, radius, size, font, text, layout } = tokens;

// Turns one text token into a MUI text style
const textStyle = (t, fontFamily = font.body) => ({
  fontFamily,
  fontSize: `${t.size}px`,
  lineHeight: `${t.lineHeight}px`,
  fontWeight: t.weight,
  letterSpacing: "normal",
});

const theme = createTheme({
  // color palette, of what is used for primary, error, background, and text.
  palette: {
    primary: {
      main: color.primary,
      dark: color.primaryHover,
      contrastText: color.onPrimary,
    },
    error: {
      main: color.error,
      dark: color.errorHover,
      contrastText: color.onError,
    },
    background: { default: color.background, paper: color.surface },
    text: { primary: color.onyx, secondary: color.textMuted },
  },

  // text styles (font sizes, line heights, weights)
  typography: {
    fontFamily: font.body,
    h1: textStyle(text.display, font.heading), // display
    h2: textStyle(text.title, font.heading), // title
    h3: textStyle(text.heading), // heading
    h4: textStyle(text.item), // item
    body1: textStyle(text.body), // body
    button: { ...textStyle(text.label), textTransform: "none" }, // label
    caption: textStyle(text.caption), // caption
  },

  // radius (border radius for buttons, inputs)
  shape: { borderRadius: radius.md },

  // component overrides (for MUI components) with our own tokens and styles.
  components: {
    // the button from MUI, but overridden to use our tokens and styles
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          minHeight: size.tapTarget,
          padding: `${space[3]}px ${space[6]}px`,
          borderRadius: `${radius.full}px`,
          "&:focus-visible": {
            outline: `${size.focusRing}px solid ${color.onyx}`,
            outlineOffset: `${size.focusRingGap}px`,
          },
          "&.Mui-disabled": {
            backgroundColor: color.disabledBg,
            color: color.disabledText,
            borderColor: color.disabledBg,
          },
        },
        outlined: {
          backgroundColor: color.surface,
          borderColor: color.border,
          borderWidth: size.outlineBorder,
          "&:hover": {
            backgroundColor: color.primarySoft,
            borderColor: color.border,
            borderWidth: size.outlineBorder,
          },
        },
      },
    },

    // the input field from MUI, but overridden to use our tokens and styles
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          minHeight: size.tapTarget,
          borderRadius: `${radius.md}px`,
          backgroundColor: color.surface,
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: color.border,
            borderWidth: size.fieldBorder,
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: color.onyx,
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: color.primary,
            borderWidth: size.fieldBorderActive,
          },
          "&.Mui-error .MuiOutlinedInput-notchedOutline": {
            borderColor: color.error,
            borderWidth: size.fieldBorderActive,
          },
          "&.Mui-disabled": { backgroundColor: color.disabledBg },
          "&.Mui-disabled .MuiOutlinedInput-notchedOutline": {
            borderColor: color.disabledBg,
          },
        },
        input: {
          padding: `${space[3]}px ${space[4]}px`,
          "&::placeholder": { color: color.textMuted, opacity: 1 },
        },
      },
    },

    // the helper text below the input field from MUI, but overridden to use our tokens and styles
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          display: "flex",
          alignItems: "center",
          gap: `${space[1]}px`,
          margin: `${space[2]}px 0 0`,
          ...textStyle(text.caption),
          "&.Mui-error": { color: color.error },
        },
      },
    },

    // Pop-up frame
    MuiDialog: {
      styleOverrides: {
        root: {
          "& .MuiDialog-paper": {
            borderRadius: `${radius.lg}px`,
            padding: `${space[6]}px`,
            backgroundColor: color.surface,
            backgroundImage: "none",
            margin: `${space[4]}px`,
            display: "flex",
            flexDirection: "column",
            gap: `${space[4]}px`,
          },
        },
      },
    },

    // Page layout: every page is a <Container>, centred, mobile-first width,
    // its parts stacked with 24 px between them.
    MuiContainer: {
      defaultProps: { component: "main", maxWidth: false },
      styleOverrides: {
        root: {
          maxWidth: layout.pageWidth,
          minHeight: "100vh",
          padding: `${space[6]}px`,
          display: "flex",
          flexDirection: "column",
          gap: `${space[6]}px`,
        },
      },
      variants: [
        {
          props: { className: "centered" },
          style: {
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
          },
        },
      ],
    },

    // icon + label button (Back, Home, Log out, Add). Used by components/common/LabeledIconButton
    LabeledIconButton: {
      styleOverrides: {
        root: {
          flexDirection: "column",
          gap: `${space[1]}px`,
          minWidth: size.tapTarget,
          borderRadius: `${radius.md}px`,
          "&:focus-visible": {
            outline: `${size.focusRing}px solid ${color.onyx}`,
            outlineOffset: `${size.focusRingGap}px`,
          },
        },
        // the box around the icon; circled = false leaves it without outline.
        // ownerState?. : MUI also runs this function for the root, where it is undefined
        circle: ({ theme, ownerState }) => ({
          width: size.tapTarget,
          height: size.tapTarget,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: `${radius.full}px`,
          transition: "background-color 150ms",
          // no outline: the same soft hover as a plain IconButton (like the pencil)
          ".LabeledIconButton-root:hover &": {
            backgroundColor: theme.palette.action.hover,
          },
          ...(ownerState?.circled && {
            backgroundColor: color.surface,
            border: `${size.fieldBorder}px solid ${color.border}`,
            ".LabeledIconButton-root:hover &": {
              backgroundColor: color.primarySoft,
            },
          }),
        }),
      },
    },

    // list card (a pressable row)
    MuiListItemButton: {
      styleOverrides: {
        root: {
          minHeight: size.listRow,
          padding: `${space[3]}px ${space[4]}px`,
          borderRadius: `${radius.md}px`,
          backgroundColor: color.surface,
          border: `${size.fieldBorder}px solid ${color.border}`,
          "&:hover": { backgroundColor: color.primarySoft },
          "&.Mui-selected": {
            backgroundColor: color.primarySoft,
            "&:hover": { backgroundColor: color.primarySoft },
          },
          "&:focus-visible": {
            outline: `${size.focusRing}px solid ${color.onyx}`,
            outlineOffset: `${size.focusRingGap}px`,
          },
          "&.MuiListItem-secondaryAction > .MuiListItemButton-root": {
            paddingRight: `${size.tapTarget + space[4]}px`,
          },
        },
      },
    },

    // the stack of list cards
    MuiList: {
      styleOverrides: {
        root: {
          padding: 0,
          display: "flex",
          flexDirection: "column",
          gap: `${space[3]}px`,
          ".MuiDialog-paper &": {
            maxHeight: layout.modalListMaxHeight,
            overflowY: "auto",
          },
        },
      },
    },

    MuiListItem: {
      styleOverrides: {
        root: {
          minHeight: size.listRow,
          backgroundColor: color.surface,
          borderRadius: `${radius.md}px`,
          border: `${size.fieldBorder}px solid ${color.border}`,
          marginBottom: `${space[2]}px`,
          "&:not(.MuiListItem-padding)": {
            border: "none",
            backgroundColor: "transparent",
          },
        },
      },
    },

    MuiListItemIcon: {
      styleOverrides: {
        root: {
          minWidth: 40,
          color: color.onyx,
        },
      },
    },

    MuiChip: {
      styleOverrides: {
        root: {
          backgroundColor: color.primarySoft,
          color: color.onyx,
          borderRadius: `${radius.sm}px`,
          ...textStyle(text.caption),
          height: 28,
          marginLeft: `${space[2]}px`,
        },
        icon: { color: "inherit", fontSize: size.iconSmall },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: `${radius.md}px`,
          backgroundColor: color.surface,
          border: `${size.fieldBorder}px solid ${color.border}`,
          boxShadow: "none",
        },
        // your MuiList override adds a 12 px gap, which a menu doesn't need
        list: { padding: `${space[1]}px 0`, gap: 0 },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          minHeight: size.tapTarget,
          gap: `${space[3]}px`,
          // icons take the colour of the text, so "Delete list" is red as a whole
          "& .MuiListItemIcon-root": { minWidth: 0, color: "inherit" },
        },
      },
    },

    MuiLink: {
      styleOverrides: {
        root: {
          minHeight: size.tapTarget,
          padding: `0 ${space[2]}px`,
          // a disabled link is not shown, but keeps its space,
          // so the page does not move when it appears
          "&:disabled": { visibility: "hidden" },
        },
      },
    },
  },
});

export default theme;
