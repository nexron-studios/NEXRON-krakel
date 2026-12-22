<script setup lang="ts">
const { value } = defineProps<{ value: string; label: string }>()

const emit = defineEmits<{
  rename: [name: string]
}>()

// An emptied field falls back to the old name: the store keeps names non-empty.
const commit = (event: Event) => {
  const input = event.target as HTMLInputElement
  const name = input.value.trim()
  if (!name || name === value) {
    input.value = value
    return
  }
  emit('rename', name)
}

const revert = (event: KeyboardEvent) => {
  const input = event.target as HTMLInputElement
  input.value = value
  input.blur()
}
</script>

<!-- Text edited in place: looks like a label, the dashed underline says it can be changed. -->
<template>
  <input
    :value
    :aria-label="label"
    type="text"
    autocomplete="off"
    spellcheck="false"
    maxlength="40"
    class="w-full min-w-0 cursor-text rounded-lg bg-transparent px-2 py-1 font-semibold text-foreground underline decoration-foreground/25 decoration-dashed decoration-2 underline-offset-6 outline-hidden transition-colors hover:bg-foreground/5 focus-visible:bg-card focus-visible:no-underline focus-visible:ring-3 focus-visible:ring-ring/50"
    @change="commit"
    @keydown.enter="($event.target as HTMLInputElement).blur()"
    @keydown.esc.stop="revert"
  />
</template>
