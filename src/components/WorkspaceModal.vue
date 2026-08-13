<script setup lang="ts">
// The modal every tab creates things in.
//
// Its own component because the chrome is the part worth having once: a
// backdrop that stops the page behind it, a heading, a way out by button and
// by Escape, and a panel that scrolls when what the host put inside is taller
// than the window. An upload form and a labelset form should not each be
// solving that.
//
// Clicking the backdrop does not close it. What is inside is a half-filled
// form often enough that losing it to a stray click is a bad trade for the
// convenience.

import { onMounted, onUnmounted } from 'vue'

defineProps<{ title: string }>()
const emit = defineEmits<{ close: [] }>()

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('close')
}

onMounted(() => document.addEventListener('keydown', onKey))
onUnmounted(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="lw-backdrop">
    <div class="lw-modal" role="dialog" aria-modal="true" :aria-label="title">
      <header class="lw-modal-head">
        <h2>{{ title }}</h2>
        <button class="lw-x" aria-label="Close" @click="emit('close')">✕</button>
      </header>
      <div class="lw-modal-body">
        <slot />
      </div>
    </div>
  </div>
</template>
