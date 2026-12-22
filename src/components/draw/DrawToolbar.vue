<script setup lang="ts">
import type { Component } from 'vue'
import { Eraser, Pencil, Redo2, Trash2, Undo2 } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import DrawTip from '@/components/draw/DrawTip.vue'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useDrawing } from '@/composables/useDrawing'
import {
  drawColorList,
  drawToolList,
  drawWidthList,
  type DrawColor,
  type DrawTool,
  type DrawWidth
} from '@/utils/draw/strokes'

// Tool, colour and width pickers plus undo, redo and clear, above the pad.
const { modKey } = defineProps<{ modKey: string }>()

const TOOL_ICONS: Record<DrawTool, Component> = { pen: Pencil, eraser: Eraser }

const SWATCHES: Record<DrawColor, string> = {
  ink: 'bg-pad-ink',
  red: 'bg-team-1',
  blue: 'bg-team-2',
  green: 'bg-team-3',
  orange: 'bg-team-5',
  yellow: 'bg-pad-yellow',
  purple: 'bg-team-6',
  pink: 'bg-team-4',
  brown: 'bg-pad-brown'
}

const WIDTH_DOTS: Record<DrawWidth, string> = { s: 'size-1', m: 'size-1.5', l: 'size-2.5' }

// Touch-sized on coarse pointers; the selected item takes the accent so it reads on the sand.
const ITEM_CLASS =
  'motion-press size-10 p-0 touch-manipulation pointer-coarse:size-11 data-[state=on]:bg-accent data-[state=on]:text-accent-foreground'

const { t } = useI18n()
const drawing = useDrawing()

// A single toggle group emits nothing when its item is clicked again; the pad always has a choice.
const oneOf = <T,>(list: readonly T[], value: unknown) => list.find((item) => item === value)

const pickTool = (value: unknown) => {
  const tool = oneOf(drawToolList, value)
  if (tool) drawing.tool.value = tool
}
// Picking a colour means drawing with it, so it leaves the eraser.
const pickColor = (value: unknown) => {
  const color = oneOf(drawColorList, value)
  if (!color) return
  drawing.color.value = color
  drawing.tool.value = 'pen'
}
const pickWidth = (value: unknown) => {
  const width = oneOf(drawWidthList, value)
  if (width) drawing.width.value = width
}
</script>

<template>
  <div class="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
    <ToggleGroup
      type="single"
      :model-value="drawing.tool.value"
      :aria-label="t('draw.tools')"
      :spacing="1"
      @update:model-value="pickTool"
    >
      <DrawTip v-for="tool in drawToolList" :key="tool" :label="t(`draw.tool.${tool}`)">
        <ToggleGroupItem :value="tool" :aria-label="t(`draw.tool.${tool}`)" :class="ITEM_CLASS">
          <component :is="TOOL_ICONS[tool]" class="size-5" aria-hidden="true" />
        </ToggleGroupItem>
      </DrawTip>
    </ToggleGroup>

    <ToggleGroup
      type="single"
      :model-value="drawing.color.value"
      :aria-label="t('draw.colors')"
      :spacing="1"
      class="flex-wrap justify-center max-sm:max-w-60"
      @update:model-value="pickColor"
    >
      <DrawTip v-for="color in drawColorList" :key="color" :label="t(`draw.color.${color}`)">
        <ToggleGroupItem :value="color" :aria-label="t(`draw.color.${color}`)" :class="ITEM_CLASS">
          <span
            class="block size-6 rounded-full ring-offset-2 ring-offset-background"
            :class="[
              SWATCHES[color],
              drawing.color.value === color ? 'ring-2 ring-foreground' : 'ring-1 ring-border'
            ]"
          />
        </ToggleGroupItem>
      </DrawTip>
    </ToggleGroup>

    <ToggleGroup
      type="single"
      :model-value="drawing.width.value"
      :aria-label="t('draw.widths')"
      :spacing="1"
      @update:model-value="pickWidth"
    >
      <DrawTip v-for="width in drawWidthList" :key="width" :label="t(`draw.width.${width}`)">
        <ToggleGroupItem :value="width" :aria-label="t(`draw.width.${width}`)" :class="ITEM_CLASS">
          <span class="block rounded-full bg-current" :class="WIDTH_DOTS[width]" />
        </ToggleGroupItem>
      </DrawTip>
    </ToggleGroup>

    <div role="group" :aria-label="t('draw.actions')" class="flex items-center gap-1">
      <DrawTip :label="t('global.undo')" :shortcut="`${modKey} Z`">
        <Button
          variant="ghost"
          :class="ITEM_CLASS"
          :aria-label="t('global.undo')"
          :disabled="!drawing.canUndo.value"
          @click="drawing.undo"
        >
          <Undo2 class="size-5" aria-hidden="true" />
        </Button>
      </DrawTip>
      <DrawTip :label="t('draw.redo')" :shortcut="`${modKey} Y`">
        <Button
          variant="ghost"
          :class="ITEM_CLASS"
          :aria-label="t('draw.redo')"
          :disabled="!drawing.canRedo.value"
          @click="drawing.redo"
        >
          <Redo2 class="size-5" aria-hidden="true" />
        </Button>
      </DrawTip>
      <DrawTip :label="t('draw.clear')">
        <Button
          variant="ghost"
          :class="ITEM_CLASS"
          :aria-label="t('draw.clear')"
          :disabled="drawing.isEmpty.value"
          @click="drawing.clear"
        >
          <Trash2 class="size-5" aria-hidden="true" />
        </Button>
      </DrawTip>
    </div>
  </div>
</template>
