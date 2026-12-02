<script setup lang="ts">
import { ref, type HTMLAttributes } from 'vue';
import { cn } from '@/lib/cn';
import type { PerfProp } from '@/provider/context';
import { useCobhamI18n } from '@/provider/useCobhamI18n';
import Avatar from './Avatar.vue';
import Badge from './Badge.vue';
import Button from '@/components/actions/Button.vue';

/**
 * Single discussion comment rendered in {@link CommentThread}.
 */
export interface CommentEntry {
  /** Stable unique comment identifier. */
  id: string;
  /** Comment author display name. */
  author: string;
  /** Formatted timestamp string. */
  timestamp: string;
  /** Comment text body. */
  body: string;
  /** Optional author avatar image URL. */
  avatarUrl?: string;
  /** Optional role badge shown beside author name. */
  role?: string;
}

/**
 * Props accepted by the collaborative {@link CommentThread}.
 */
export interface CommentThreadProps {
  /** Chronological comment entries. */
  comments: CommentEntry[];
  /** Show bottom reply composer (`true` by default). */
  canReply?: boolean;
  /** Loading state on the submit button. */
  submitting?: boolean;
  /** Custom composer placeholder text. */
  placeholder?: string;
  /** Performance tier override. */
  perf?: PerfProp;
  /** Additional classes. */
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<CommentThreadProps>(), {
  canReply: true,
  submitting: false,
  perf: 'inherit',
});

const emit = defineEmits<{
  submit: [body: string];
}>();

const { t } = useCobhamI18n();
const draft = ref('');

function submitReply(): void {
  const trimmed = draft.value.trim();
  if (!trimmed || props.submitting) return;
  emit('submit', trimmed);
  draft.value = '';
}
</script>

<template>
  <section :class="cn('flex flex-col gap-3', $props.class)">
    <div v-if="comments.length > 0" class="flex flex-col gap-2">
      <article
        v-for="comment in comments"
        :key="comment.id"
        class="cb-panel cb-contain flex gap-3 border border-cb-border p-3"
      >
        <Avatar :name="comment.author" :src="comment.avatarUrl" size="sm" />
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-xs font-semibold text-cb-text-bright">{{ comment.author }}</span>
            <Badge v-if="comment.role" variant="info">{{ comment.role }}</Badge>
            <span class="cb-mono ml-auto text-[11px] text-cb-muted">{{ comment.timestamp }}</span>
          </div>
          <p class="mt-1 whitespace-pre-wrap text-xs text-cb-text">{{ comment.body }}</p>
        </div>
      </article>
    </div>

    <div v-if="canReply" class="flex flex-col gap-2">
      <textarea
        v-model="draft"
        rows="2"
        :placeholder="placeholder ?? t('addTagPlaceholder')"
        class="cb-textarea w-full text-xs"
      />
      <div class="flex justify-end">
        <Button
          data-testid="cb-comment-submit"
          variant="primary"
          size="xs"
          :loading="submitting"
          :disabled="draft.trim().length === 0"
          :perf="perf"
          @click="submitReply"
        >
          {{ t('save') }}
        </Button>
      </div>
    </div>
  </section>
</template>

