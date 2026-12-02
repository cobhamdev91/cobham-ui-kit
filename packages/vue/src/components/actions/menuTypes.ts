import type { PixelIconName } from '@cobham/ui-core';

/**
 * Single selectable action entry for {@link DropdownMenu}, {@link SplitButton}, and {@link ContextMenu}.
 */
export interface DropdownMenuItem {
  /** Stable unique action identifier emitted on selection. */
  id: string;
  /** Visible action label. */
  label: string;
  /** Optional 16x16 crisp-pixel icon name. */
  icon?: PixelIconName;
  /** Optional keyboard shortcut hint rendered inside a keycap. */
  shortcut?: string;
  /** Disable selection and interaction. */
  disabled?: boolean;
  /** Highlight the action with semantic danger coloring. */
  danger?: boolean;
  /** Render a visual divider immediately above this item. */
  separatorBefore?: boolean;
}

