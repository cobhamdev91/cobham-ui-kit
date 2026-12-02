import './styles/entry.css';

// Core theme runtime & token utilities (zero subpath heavy deps imported here)
export {
  DEFAULT_KIT_ID,
  DEFAULT_PERF_LEVEL,
  DEFAULT_STORAGE_KEY,
  DEFAULT_SYNC_CHANNEL,
  DEFAULT_THEME_ID,
  DEFAULT_MESSAGES_EN,
  DEFAULT_MESSAGES_VI,
  PERF_LEVELS,
  PIXEL_ICON_NAMES,
  PIXEL_ICON_SPRITES,
  PIXEL_THEME_PRESETS,
  THEME_DATA_ATTRS,
  Z_INDEX_SCALE,
  applyThemeState,
  calculateContrastRatio,
  findThemePreset,
  getRegisteredKits,
  getRelativeLuminance,
  getThemePresets,
  registerKit,
  registerThemePreset,
  renderPixelIconSvg,
  resolveMessages,
  resolveThemeState,
  subscribeThemeSync,
  type CobhamLocale,
  type CobhamMessages,
  type ColorScheme,
  type KitId,
  type KitMeta,
  type PerfLevel,
  type PixelIconName,
  type PixelRect,
  type RenderPixelSvgOptions,
  type ThemeApplyOptions,
  type ThemePresetId,
  type ThemePresetMeta,
  type ThemeResolveOptions,
  type ThemeState,
} from '@cobham/ui-core';

// Utilities & Provider
export { cn } from './lib/cn';
export {
  I18N_CTX_KEY,
  PERF_CTX_KEY,
  THEME_CTX_KEY,
  TOOLTIP_PROVIDER_CTX_KEY,
  type CobhamI18nContext,
  type CobhamThemeContext,
  type PerfProp,
} from './provider/context';
export { default as CobhamUiProvider, type CobhamUiProviderProps } from './provider/CobhamUiProvider.vue';
export { useTheme } from './provider/useTheme';
export { usePerf } from './provider/usePerf';
export { formatI18nMessage, useCobhamI18n } from './provider/useCobhamI18n';

// Composables
export { useDisclosure } from './composables/useDisclosure';
export { useDialogLayer } from './composables/useDialogLayer';
export { useFloatingPosition, type FloatingPosition } from './composables/useFloatingPosition';
export { useRovingFocus } from './composables/useRovingFocus';
export { useVirtualSlice, type VirtualSliceOptions } from './composables/useVirtualSlice';
export { useClickOutside } from './composables/useClickOutside';

// Foundations
export { default as Surface, type SurfaceProps } from './components/foundations/Surface.vue';
export { default as Panel, type PanelProps } from './components/foundations/Panel.vue';
export { default as Divider, type DividerProps } from './components/foundations/Divider.vue';
export { default as SectionHeader, type SectionHeaderProps } from './components/foundations/SectionHeader.vue';
export { default as ScrollArea, type ScrollAreaProps } from './components/foundations/ScrollArea.vue';
export { default as PixelIcon, type PixelIconProps } from './components/foundations/PixelIcon.vue';
export { default as MonoValue, type MonoValueProps } from './components/foundations/MonoValue.vue';
export { default as Kbd, type KbdProps } from './components/foundations/Kbd.vue';

// Actions
export { default as Button, type ButtonProps, type ButtonVariants } from './components/actions/Button.vue';
export { default as IconButton, type IconButtonProps } from './components/actions/IconButton.vue';
export { default as ButtonGroup, type ButtonGroupProps } from './components/actions/ButtonGroup.vue';
export {
  default as SegmentedControl,
  type SegmentedOption,
  type SegmentedControlProps,
} from './components/actions/SegmentedControl.vue';
export { default as CopyButton, type CopyButtonProps } from './components/actions/CopyButton.vue';
export { default as RefreshButton, type RefreshButtonProps } from './components/actions/RefreshButton.vue';
export { default as DropdownMenu, type DropdownMenuProps } from './components/actions/DropdownMenu.vue';
export { default as SplitButton, type SplitButtonProps } from './components/actions/SplitButton.vue';
export type { DropdownMenuItem } from './components/actions/menuTypes';

// Forms
export { default as FormField, type FormFieldProps } from './components/forms/FormField.vue';
export { default as Fieldset, type FieldsetProps } from './components/forms/Fieldset.vue';
export { default as Input, type InputProps } from './components/forms/Input.vue';
export { default as SearchInput, type SearchInputProps } from './components/forms/SearchInput.vue';
export { default as PasswordInput, type PasswordInputProps } from './components/forms/PasswordInput.vue';
export { default as NumberInput, type NumberInputProps } from './components/forms/NumberInput.vue';
export { default as Textarea, type TextareaProps } from './components/forms/Textarea.vue';
export { default as Checkbox, type CheckboxProps } from './components/forms/Checkbox.vue';
export { default as RadioGroup, type RadioGroupProps, type RadioOption } from './components/forms/RadioGroup.vue';
export { default as RadioCard, type RadioCardOption, type RadioCardProps } from './components/forms/RadioCard.vue';
export { default as Switch, type SwitchProps } from './components/forms/Switch.vue';
export { default as Slider, type SliderProps } from './components/forms/Slider.vue';
export { default as Select, type SelectOption, type SelectProps } from './components/forms/Select.vue';
export { default as Combobox, type ComboboxProps } from './components/forms/Combobox.vue';
export {
  default as DropdownFilter,
  type DropdownFilterOption,
  type DropdownFilterProps,
} from './components/forms/DropdownFilter.vue';
export {
  default as ListSortDropdown,
  type ListSortDropdownProps,
  type SortOption,
  type SortState,
} from './components/forms/ListSortDropdown.vue';
export { default as TagInput, type TagInputProps } from './components/forms/TagInput.vue';
export { default as HotkeyInput, type HotkeyInputProps } from './components/forms/HotkeyInput.vue';
export { default as DropZone, type DropZoneProps } from './components/forms/DropZone.vue';
export { default as FilePicker, type FilePickerProps } from './components/forms/FilePicker.vue';
export { default as EditableText, type EditableTextProps } from './components/forms/EditableText.vue';
export { formatByteSize, partitionFilesByRules, type FileRejection } from './components/forms/fileValidation';

// Data Display & Workspace
export { default as Card, type CardProps } from './components/data/Card.vue';
export { default as Badge, type BadgeProps, type BadgeVariants } from './components/data/Badge.vue';
export { default as StatusDot, type StatusDotProps } from './components/data/StatusDot.vue';
export { default as Chip, type ChipProps } from './components/data/Chip.vue';
export { default as Accordion, type AccordionProps } from './components/data/Accordion.vue';
export { default as AccordionItem, type AccordionItemProps } from './components/data/AccordionItem.vue';
export { default as Tabs, type TabItem, type TabsProps } from './components/data/Tabs.vue';
export { default as SettingRow, type SettingRowProps } from './components/data/SettingRow.vue';
export { default as KeyValueList, type KeyValueItem, type KeyValueListProps } from './components/data/KeyValueList.vue';
export { default as Avatar, type AvatarProps } from './components/data/Avatar.vue';
export { default as AppIconBadge, type AppIconBadgeProps } from './components/data/AppIconBadge.vue';
export { default as StatCard, type StatCardProps } from './components/data/StatCard.vue';
export { default as MediaCard, type MediaCardProps } from './components/data/MediaCard.vue';
export { default as VirtualList, type VirtualListProps } from './components/data/VirtualList.vue';
export {
  default as DataTable,
  type DataTableColumn,
  type DataTableProps,
  type DataTableSortState,
} from './components/data/DataTable.vue';
export { default as TreeView, type TreeNode, type TreeViewProps } from './components/data/TreeView.vue';
export { default as LogConsole, type LogConsoleProps, type LogLine } from './components/data/LogConsole.vue';
export { default as TaskTray, type TaskTrayItem, type TaskTrayProps } from './components/data/TaskTray.vue';
export { default as Timeline, type TimelineItem, type TimelineProps } from './components/data/Timeline.vue';
export {
  default as EntityHistoryTimeline,
  type EntityFieldChange,
  type EntityHistoryEvent,
  type EntityHistoryTimelineProps,
} from './components/data/EntityHistoryTimeline.vue';
export {
  default as EntityLinksPanel,
  type EntityLinkItem,
  type EntityLinksPanelProps,
} from './components/data/EntityLinksPanel.vue';
export {
  default as CommentThread,
  type CommentEntry,
  type CommentThreadProps,
} from './components/data/CommentThread.vue';
export {
  default as ShortcutList,
  type ShortcutEntry,
  type ShortcutGroup,
  type ShortcutListProps,
} from './components/data/ShortcutList.vue';
export { default as AgentAvatar, type AgentAvatarProps } from './components/data/AgentAvatar.vue';
export {
  default as SegmentedBar,
  type SegmentedBarProps,
  type SegmentedBarSlice,
} from './components/data/SegmentedBar.vue';
export { default as Meter, type MeterProps } from './components/data/Meter.vue';
export { default as QrMatrixFrame, type QrMatrixFrameProps } from './components/data/QrMatrixFrame.vue';

// Feedback & Overlays
export { default as Alert, type AlertProps } from './components/feedback/Alert.vue';
export { default as Banner, type BannerProps } from './components/feedback/Banner.vue';
export { default as ProgressBar, type ProgressBarProps } from './components/feedback/ProgressBar.vue';
export { default as Spinner, type SpinnerProps } from './components/feedback/Spinner.vue';
export { default as EmptyState, type EmptyStateProps } from './components/feedback/EmptyState.vue';
export { default as ErrorState, type ErrorStateProps } from './components/feedback/ErrorState.vue';
export { default as Skeleton, type SkeletonProps } from './components/feedback/Skeleton.vue';
export { default as Modal, type ModalProps } from './components/feedback/Modal.vue';
export { default as ConfirmModal, type ConfirmModalProps } from './components/feedback/ConfirmModal.vue';
export { default as Drawer, type DrawerPlacement, type DrawerProps } from './components/feedback/Drawer.vue';
export { default as Popover, type PopoverProps } from './components/feedback/Popover.vue';
export { default as Tooltip, type TooltipProps } from './components/feedback/Tooltip.vue';
export { default as ContextMenu, type ContextMenuProps } from './components/feedback/ContextMenu.vue';
export { default as Toast, type ToastProps } from './components/feedback/Toast.vue';
export { default as ToastContainer, type ToastContainerProps } from './components/feedback/ToastContainer.vue';
export {
  useToast,
  type CreateToastInput,
  type ToastEntry,
  type ToastTone,
} from './components/feedback/toastStore';
export { default as BrandMiniLoader, type BrandMiniLoaderProps } from './components/feedback/BrandMiniLoader.vue';
export {
  default as WorkflowPulseIndicator,
  type WorkflowPulseIndicatorProps,
} from './components/feedback/WorkflowPulseIndicator.vue';

// Layout Shell
export { default as AppShell, type AppShellProps } from './components/layout/AppShell.vue';
export { default as Sidebar, type SidebarProps } from './components/layout/Sidebar.vue';
export { default as Topbar, type TopbarProps } from './components/layout/Topbar.vue';
export { default as BottomNav, type BottomNavItem, type BottomNavProps } from './components/layout/BottomNav.vue';
export { default as PageHeader, type PageHeaderProps } from './components/layout/PageHeader.vue';
export {
  default as DetailActionFooter,
  type DetailActionFooterProps,
} from './components/layout/DetailActionFooter.vue';
export { default as Toolbar, type ToolbarProps } from './components/layout/Toolbar.vue';
export { default as FloatingBar, type FloatingBarProps } from './components/layout/FloatingBar.vue';
export { default as Grid, type GridProps } from './components/layout/Grid.vue';
export { default as Stack, type StackProps } from './components/layout/Stack.vue';
export { default as SplitPane, type SplitPaneProps } from './components/layout/SplitPane.vue';
export { default as RightPanel, type RightPanelProps } from './components/layout/RightPanel.vue';

// Navigation
export { default as Breadcrumb, type BreadcrumbItem, type BreadcrumbProps } from './components/navigation/Breadcrumb.vue';
export { default as Pagination, type PaginationProps } from './components/navigation/Pagination.vue';
export { default as Stepper, type StepItem, type StepperProps } from './components/navigation/Stepper.vue';
export {
  default as CommandPalette,
  type CommandItem,
  type CommandPaletteProps,
} from './components/navigation/CommandPalette.vue';
export { default as TocNav, type TocHeading, type TocNavProps } from './components/navigation/TocNav.vue';
