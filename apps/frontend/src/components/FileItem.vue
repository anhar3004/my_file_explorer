<template>
  <div class="folder-node">
    <div class="folder-label" :class="{ 'active': selectedId === node.id }" @click="selectFolder">
      <span class="arrow" @click.stop="toggleOpen"
        :style="{ visibility: node.children && node.children.length ? 'visible' : 'hidden' }">
        {{ isOpen ? '▼' : '▶' }}
      </span>
      <span class="icon">📁</span>
      <span class="name">{{ node.name }}</span>
    </div>

    <div v-if="isOpen && node.children && node.children.length > 0" class="children-container">
      <FileItem v-for="child in node.children" :key="child.id" :node="child" :selectedId="selectedId"
        @select="$emit('select', $event)" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{
  node: any;
  selectedId: number | null;
}>();

const emit = defineEmits(['select']);

const isOpen = ref(false);

const toggleOpen = () => {
  isOpen.value = !isOpen.value;
};

const selectFolder = () => {
  if (!isOpen.value) isOpen.value = true;
  emit('select', props.node);
};

const hasDescendant = (folder: any, targetId: number): boolean => {
  if (!folder.children) return false;
  return folder.children.some((child: any) =>
    child.id === targetId || hasDescendant(child, targetId)
  );
};

watch(() => props.selectedId, (newId) => {
  if (newId) {
    if (props.node.id === newId || hasDescendant(props.node, newId)) {
      isOpen.value = true;
    }
  }
}, { immediate: true });
</script>

<style scoped>
.folder-node {
  margin-left: 10px;
}

.folder-label {
  display: flex;
  align-items: center;
  padding: 6px;
  cursor: pointer;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.folder-label:hover {
  background-color: #f0f0f0;
}

.folder-label.active {
  background-color: #d0e8ff;
  color: #0056b3;
  font-weight: 600;
}

.arrow {
  margin-right: 8px;
  cursor: pointer;
  width: 15px;
  text-align: center;
  color: #888;
  font-size: 11px;
}

.arrow:hover {
  color: #333;
}

.icon {
  margin-right: 8px;
}

.name {
  user-select: none;
}

.children-container {
  border-left: 1px dashed #ccc;
  margin-left: 12px;
  padding-left: 5px;
}
</style>