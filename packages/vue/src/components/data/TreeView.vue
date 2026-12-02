<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue';
import type { PixelIconName } from '@cobham/ui-core';
import { cn } from '@/lib/cn';
import PixelIcon from '@/components/foundations/PixelIcon.vue';
import Badge from '@/components/data/Badge.vue';

/**
 * Recursive hierarchy node rendered by {@link TreeView}.
 */
export interface TreeNode {
  /** Stable unique identifier. */
  id: string;
  /** Visible node label. */
  label: string;
  /** Optional custom sprite icon. */
  icon?: PixelIconName;
  /** Optional trailing count or status badge. */
  badge?: string | number;
  /** Nested child nodes. */
  children?: TreeNode[];
}

/**
 * Props accepted by the collapsible hierarchical {@link TreeView}.
 */
export interface TreeViewProps {
  /** Top-level tree nodes. */
  nodes: TreeNode[];
  /** Expanded branch IDs (`v-model:expandedIds`). */
  expandedIds?: string[];
  /** Currently selected node ID (`v-model:selectedId`). */
  selectedId?: string | null;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

interface FlatTreeRow {
  node: TreeNode;
  depth: number;
  hasChildren: boolean;
  expanded: boolean;
}

const props = withDefaults(defineProps<TreeViewProps>(), {
  expandedIds: () => [],
  selectedId: null,
});

const emit = defineEmits<{
  'update:expandedIds': [ids: string[]];
  'update:selectedId': [id: string];
  select: [node: TreeNode];
}>();

const expandedSet = computed(() => new Set(props.expandedIds));

const visibleRows = computed<FlatTreeRow[]>(() => {
  const result: FlatTreeRow[] = [];
  const visit = (list: TreeNode[], depth: number): void => {
    for (const node of list) {
      const hasChildren = Boolean(node.children && node.children.length > 0);
      const expanded = expandedSet.value.has(node.id);
      result.push({ node, depth, hasChildren, expanded });
      if (hasChildren && expanded && node.children) {
        visit(node.children, depth + 1);
      }
    }
  };
  visit(props.nodes, 0);
  return result;
});

function toggleExpand(id: string): void {
  const next = expandedSet.value.has(id)
    ? props.expandedIds.filter((item) => item !== id)
    : [...props.expandedIds, id];
  emit('update:expandedIds', next);
}

function selectNode(node: TreeNode): void {
  emit('update:selectedId', node.id);
  emit('select', node);
}
</script>

<template>
  <div role="tree" :class="cn('flex flex-col gap-0.5 text-sm', props.class)">
    <div
      v-for="row in visibleRows"
      :key="row.node.id"
      role="treeitem"
      :aria-expanded="row.hasChildren ? (row.expanded ? 'true' : 'false') : undefined"
      :aria-selected="selectedId === row.node.id ? 'true' : 'false'"
      :style="{ paddingLeft: `${row.depth * 16 + 6}px` }"
      :class="
        cn(
          'flex items-center gap-1.5 px-2 py-1',
          selectedId === row.node.id
            ? 'bg-cb-active text-cb-text-bright font-medium'
            : 'text-cb-text hover:bg-cb-hover',
        )
      "
    >
      <button
        v-if="row.hasChildren"
        type="button"
        class="cb-focusable shrink-0 text-cb-muted hover:text-cb-text"
        @click.stop="toggleExpand(row.node.id)"
      >
        <PixelIcon :name="row.expanded ? 'chevron-down' : 'chevron-right'" :size="12" />
      </button>
      <span v-else class="w-3 shrink-0" />

      <button
        type="button"
        :data-testid="`cb-tree-node-${row.node.id}`"
        class="cb-focusable flex min-w-0 flex-1 items-center gap-2 text-left"
        @click="selectNode(row.node)"
      >
        <PixelIcon
          :name="row.node.icon ?? (row.hasChildren ? 'folder' : 'file')"
          :size="14"
          class="shrink-0 text-cb-muted"
        />
        <span class="truncate">{{ row.node.label }}</span>
        <Badge v-if="row.node.badge !== undefined" variant="neutral" class="ml-auto">
          {{ row.node.badge }}
        </Badge>
      </button>
    </div>
  </div>
</template>

