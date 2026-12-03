
<script setup>
import { computed } from 'vue'

const props = defineProps({
  message: {
    type: String,
    default: ''
  },
  type: {
    type: String,
    default: 'success'
  }
})

const isError = computed(() => props.type === 'error')
</script>

<template>
  <div
    v-if="message"
    class="status-message"
    :class="{ error: isError }"
    role="status"
    aria-live="polite"
  >
    <span class="status-icon">
      {{ isError ? '!' : '✓' }}
    </span>

    <span>{{ message }}</span>
  </div>
</template>

<style scoped>
.status-message {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 18px;
  padding: 14px;
  background-color: #eef7f1;
  border: 1px solid #b8dfc5;
  border-radius: 6px;
  color: #087b56;
  font-size: 14px;
}

.status-message.error {
  background-color: #fff0f0;
  border-color: #efc0c0;
  color: #b42318;
}

.status-icon {
  font-weight: bold;
  font-size: 18px;
}
</style>
