/**
 * Card entity displayed inside a {@link KanbanBoard} column.
 */
export interface KanbanCardItem {
  /** Stable unique card identifier. */
  id: string;
  /** Parent column identifier. */
  columnId: string;
  /** Primary card headline. */
  title: string;
  /** Concise secondary card summary. */
  description?: string;
  /** Optional priority or status label pills. */
  tags?: string[];
  /** Assignee display name. */
  assignee?: string;
  /** Semantic accent tone. */
  tone?: 'primary' | 'info' | 'warn' | 'danger' | 'neutral';
}

/**
 * Swimlane / workflow column definition for {@link KanbanBoard}.
 */
export interface KanbanColumn {
  /** Stable unique column identifier. */
  id: string;
  /** Column header title. */
  title: string;
  /** Optional work-in-progress warning threshold. */
  wipLimit?: number;
  /** Optional nested cards array for this column. */
  cards?: KanbanCardItem[];
  /** Reveal a Load More trigger at the bottom of the column. */
  hasMore?: boolean;
}

/**
 * Payload emitted when a card is dragged across or within columns.
 */
export interface KanbanMovePayload {
  /** Moved card identifier. */
  cardId: string;
  /** Origin column identifier. */
  fromColumnId: string;
  /** Destination column identifier. */
  toColumnId: string;
  /** Destination zero-based card index. */
  newIndex: number;
}

