/**
 * hosanna-ui — public API.
 *
 * Styles are NOT imported here. A JS module cannot import CSS without forcing a
 * particular bundler on every consumer, so the stylesheet ships as a separate
 * entry point that the app imports once:
 *
 *   import "hosanna-ui/styles.css";
 */

// --- theme -----------------------------------------------------------------
export {
  ThemeProvider,
  ThemeScript,
  useTheme,
  ACCENTS,
  type Theme,
  type Density,
  type Accent,
  type ThemeProviderProps,
  type ThemeScriptProps,
} from "./components/theme/theme-provider";

// --- forms -----------------------------------------------------------------
export {
  Button,
  type ButtonProps,
  type ButtonVariant,
  type ButtonSize,
} from "./components/button/button";
export { IconButton, type IconButtonProps } from "./components/icon-button/icon-button";
export { Input, type InputProps, type InputSize } from "./components/input/input";
export { Textarea, type TextareaProps } from "./components/textarea/textarea";
export { Checkbox, type CheckboxProps } from "./components/checkbox/checkbox";
export {
  Radio,
  RadioGroup,
  type RadioProps,
  type RadioGroupProps,
} from "./components/radio/radio";
export { Switch, type SwitchProps } from "./components/switch/switch";
export { Label, type LabelProps } from "./components/label/label";
export {
  Field,
  useFieldControl,
  type FieldProps,
  type FieldContextValue,
} from "./components/field/field";
export {
  Select,
  SelectItem,
  SelectGroup,
  SelectSeparator,
  type SelectProps,
  type SelectItemProps,
  type SelectGroupProps,
} from "./components/select/select";

// --- layout & structure ----------------------------------------------------
export { Stack, type StackProps } from "./components/stack/stack";
export { Grid, type GridProps } from "./components/grid/grid";

// --- canvas ----------------------------------------------------------------
export {
  Gradient,
  GRADIENT_PRESETS,
  GRADIENT_PRESET_NAMES,
  type GradientProps,
  type GradientConfig,
  type GradientPreset,
} from "./components/gradient/gradient";
export { Container, type ContainerProps } from "./components/container/container";
export { Separator, type SeparatorProps } from "./components/separator/separator";
export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardBody,
  CardFooter,
  type CardProps,
  type CardTitleProps,
} from "./components/card/card";
export {
  Tabs,
  TabList,
  Tab,
  TabPanel,
  type TabsProps,
  type TabListProps,
  type TabProps,
  type TabPanelProps,
} from "./components/tabs/tabs";
export {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
  type AccordionProps,
  type AccordionItemProps,
} from "./components/accordion/accordion";
export {
  Breadcrumb,
  type BreadcrumbProps,
  type BreadcrumbItem,
} from "./components/breadcrumb/breadcrumb";
export { PageHeader, type PageHeaderProps } from "./components/page-header/page-header";
export {
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  ToolbarSpacer,
  type ToolbarProps,
  type ToolbarButtonProps,
} from "./components/toolbar/toolbar";

// --- typography ------------------------------------------------------------
export {
  Text,
  Heading,
  type TextProps,
  type HeadingProps,
  type TextSize,
  type TextTone,
} from "./components/text/text";
export { Kbd, type KbdProps } from "./components/kbd/kbd";

// --- data display & states -------------------------------------------------
export {
  Table,
  TableHead,
  TableBody,
  TableFoot,
  TableRow,
  TableCell,
  TableHeaderCell,
  TableCaption,
  type TableProps,
  type TableRowProps,
  type TableCellProps,
  type TableHeaderCellProps,
  type SortDirection,
} from "./components/table/table";
export { Badge, type BadgeProps, type BadgeTone } from "./components/badge/badge";
export {
  Avatar,
  AvatarGroup,
  type AvatarProps,
  type AvatarGroupProps,
  type AvatarSize,
} from "./components/avatar/avatar";
export { Skeleton, type SkeletonProps } from "./components/skeleton/skeleton";
export {
  Spinner,
  type SpinnerProps,
  type SpinnerVariant,
  type SpinnerSize,
} from "./components/spinner/spinner";
export {
  EmptyState,
  ErrorState,
  type EmptyStateProps,
  type ErrorStateProps,
} from "./components/empty-state/empty-state";
export { Pagination, type PaginationProps } from "./components/pagination/pagination";

// --- overlays & feedback ---------------------------------------------------
export {
  Dialog,
  ConfirmDialog,
  type DialogProps,
  type ConfirmDialogProps,
} from "./components/dialog/dialog";
export { Drawer, type DrawerProps } from "./components/drawer/drawer";
export { Popover, type PopoverProps } from "./components/popover/popover";
export {
  Menu,
  MenuItem,
  MenuCheckboxItem,
  MenuLabel,
  MenuSeparator,
  MenuGroup,
  type MenuProps,
  type MenuItemProps,
  type MenuCheckboxItemProps,
} from "./components/menu/menu";
export {
  Tooltip,
  TooltipProvider,
  type TooltipProps,
  type TooltipProviderProps,
} from "./components/tooltip/tooltip";
export {
  ToastProvider,
  useToast,
  type ToastProviderProps,
  type ToastOptions,
  type ToastTone,
  type ToastPosition,
} from "./components/toast/toast";
export { Alert, type AlertProps, type AlertTone } from "./components/alert/alert";

// --- primitives ------------------------------------------------------------
// Exported so applications can build components that behave identically to the
// library's own, rather than reimplementing focus management from scratch.
export { Portal, type PortalProps } from "./primitives/portal";
export { Slot, type SlotProps } from "./primitives/slot";
export { usePresence } from "./primitives/use-presence";
export { useFocusTrap, type UseFocusTrapOptions } from "./primitives/use-focus-trap";
export { useDismissable, type UseDismissableOptions } from "./primitives/use-dismissable";
export { useRovingFocus, type UseRovingFocusOptions } from "./primitives/use-roving-focus";
export { useScrollLock, scrollLock } from "./primitives/use-scroll-lock";
export {
  useAnchorPosition,
  type UseAnchorPositionOptions,
  type Side,
  type Align,
} from "./primitives/use-anchor-position";

// --- utilities -------------------------------------------------------------
export { cx, type ClassValue } from "./lib/cx";
export { useControllableState } from "./lib/use-controllable-state";
export { useComposedRefs, composeRefs } from "./lib/compose-refs";
