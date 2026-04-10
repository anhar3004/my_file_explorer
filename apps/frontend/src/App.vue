<template>
  <div class="explorer-container">
    <div class="left-panel">
      <h3 class="panel-title"><span class="icon" style="font-size: 20px;">📁</span> My File Explorer</h3>
      <div v-if="loading" style="padding: 15px; font-size: 13px; color: #666;">Memuat data...</div>
      <div v-else class="tree-container">

        <FileItemCard v-for="node in folderTree" :key="node.id" :node="node" :selectedId="selectedFolder?.id || null"
          @select="handleFolderSelect" />

      </div>
    </div>

    <div class="right-panel">


      <div class="path-bar"
        style="display: flex; align-items: center; gap: 15px; padding: 10px 15px; background-color: #f0f0f0; border-bottom: 1px solid #ddd;">

        <span style="font-size: 13px; color: #555; white-space: nowrap;">
          Path: {{ selectedFolder ? selectedFolder.name : (isSearching ? 'Hasil Pencarian' : 'Pilih Folder...') }}
        </span>

        <div style="flex: 1; display: flex; gap: 5px;">
          <input v-model="searchQuery" @keyup.enter="performSearch" type="text" placeholder="🔍 Cari file/folder..."
            style="width: 100%; padding: 6px 12px; border: 1px solid #ccc; border-radius: 4px; font-size: 13px;background-color: white; color: black;" />
          <button v-if="isSearching" @click="clearSearch"
            style="background: #e0e0e0; border: 1px solid #ccc; padding: 0 10px; border-radius: 4px; cursor: pointer; font-size: 12px;">
            ✖
          </button>
        </div>

        <div v-if="selectedFolder && !isSearching" class="actions" style="display: flex; gap: 5px;">
          <button @click="createNewNode(true)" style="padding: 6px 10px; cursor: pointer;">+ Folder</button>
          <button @click="createNewNode(false)" style="padding: 6px 10px; cursor: pointer;">+ File</button>
        </div>

        <input type="file" ref="fileInput" style="display: none" @change="handleFileUpload" />
      </div>

      <div style="padding: 15px;">
        <div v-if="loadingContents" class="empty-state">Memuat data...</div>
        <div v-else>
          <div v-if="isSearching">
            <h4 style="margin-top: 0; margin-bottom: 15px; color: #555;">Hasil Pencarian untuk: "{{ searchQuery }}"</h4>
            <div class="content-grid">
              <div v-for="item in searchResults" :key="item.id" class="content-item" @click="handleResultClick(item)"
                style="display: flex; flex-direction: column; align-items: center; text-align: center; padding: 10px; border: 1px solid #eaeaea; border-radius: 8px; width: 120px; gap: 5px; cursor: pointer;">
                <span class="icon" style="font-size: 40px;">{{ item.isFolder ? '📁' : '📄' }}</span>
                <span class="name" style="font-size: 13px; color: #333; word-break: break-all;">{{ item.name }}</span>
              </div>
              <div v-if="searchResults.length === 0" class="empty-state">
                Tidak ada data yang cocok dengan pencarian Anda.
              </div>
            </div>
          </div>

          <div v-else>
            <div v-if="!selectedFolder" class="empty-state">
              Pilih folder di panel kiri untuk melihat isinya.
            </div>
            <div v-else class="content-grid">
              <div v-for="item in currentContents" :key="item.id" class="content-item"
                @click="item.isFolder ? handleFolderSelect(item) : openFile(item)" style="...">

                <span class="icon" style="font-size: 40px;">{{ item.isFolder ? '📁' : '📄' }}</span>
                <span class="name" style="font-size: 13px; color: #333; word-break: break-all;">{{ item.name }}</span>

                <div style="display: flex; gap: 10px; margin-top: auto; padding-top: 5px;">
                  <button @click.stop="renameItem(item)" title="Rename"
                    style="background: none; border: none; cursor: pointer; color: #007bff; font-size: 16px;">
                    ✏️
                  </button>

                  <button @click.stop="deleteItem(item)" title="Hapus"
                    style="background: none; border: none; cursor: pointer; color: #ff4d4f; font-size: 18px;">
                    🗑️
                  </button>
                </div>
              </div>
              <div v-if="currentContents.length === 0" class="empty-state">
                Folder ini kosong.
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import FileItemCard from './components/FileItem.vue';
import type { FileItem } from '@file-explorer/shared';

const API_BASE = 'http://localhost:3000/api';

const folderTree = ref<FileItem[]>([]);
const currentContents = ref<FileItem[]>([]);
const selectedFolder = ref<FileItem | null>(null);

const loading = ref(false);
const loadingContents = ref(false);
const fileInput = ref<HTMLInputElement | null>(null);

const fetchTree = async () => {
  loading.value = true;
  try {
    const res = await fetch(`${API_BASE}/folders/tree`);
    const json = await res.json();
    if (json.success) {
      folderTree.value = json.data;
    }
  } catch (error) {
    console.error('Gagal mengambil data tree:', error);
  } finally {
    loading.value = false;
  }
};

const handleFolderSelect = async (node: any) => {
  selectedFolder.value = node;
  loadingContents.value = true;

  try {
    const res = await fetch(`${API_BASE}/folders/${node.id}/contents`);
    const json = await res.json();
    if (json.success) {
      currentContents.value = json.data;
    }
  } catch (error) {
    console.error('Gagal mengambil isi folder:', error);
  } finally {
    loadingContents.value = false;
  }
};

const createNewNode = async (isFolder: boolean) => {
  if (!selectedFolder.value) return;

  if (isFolder) {

    const name = prompt('Masukkan nama Folder baru:');
    if (!name || name.trim() === '') return;

    try {
      const res = await fetch(`${API_BASE}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, isFolder: true, parentId: selectedFolder.value.id })
      });
      const json = await res.json();

      if (json.success) {
        await fetchTree(); 
        await handleFolderSelect(json.data);
      }

    } catch (error) {
      console.error('Gagal membuat folder:', error);
    }
  } else {
    fileInput.value?.click();
  }
};

const handleFileUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];

  if (!file || !selectedFolder.value) return;

  const formData = new FormData();
  formData.append('file', file);
  formData.append('parentId', selectedFolder.value.id.toString());

  loadingContents.value = true;
  try {
    const res = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      body: formData
    });

    const json = await res.json();
    if (json.success) {
      await handleFolderSelect(selectedFolder.value);
    } else {
      alert('Gagal mengunggah file.');
    }
  } catch (error) {
    console.error('Terjadi kesalahan saat upload:', error);
  } finally {
    loadingContents.value = false;
    if (fileInput.value) fileInput.value.value = '';
  }
};

const deleteItem = async (item: any) => {
  const confirmMsg = `Yakin ingin menghapus ${item.isFolder ? 'folder' : 'file'} "${item.name}"?`;
  if (!confirm(confirmMsg)) return;

  try {
    const res = await fetch(`${API_BASE}/items/${item.id}`, { method: 'DELETE' });
    const json = await res.json();

    if (json.success) {
      await handleFolderSelect(selectedFolder.value);
      if (item.isFolder) await fetchTree();
    }
  } catch (error) {
    console.error('Gagal menghapus:', error);
  }
};

const renameItem = async (item: FileItem) => {
  const newName = prompt(`Masukkan nama baru untuk ${item.isFolder ? 'folder' : 'file'}:`, item.name);
  
  if (!newName || newName.trim() === '' || newName === item.name) return;

  try {
    const res = await fetch(`${API_BASE}/items/${item.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName.trim() })
    });

    const json = await res.json();

    if (json.success) {
      if (selectedFolder.value) {
        await handleFolderSelect(selectedFolder.value);
      }
      
      if (item.isFolder) {
        await fetchTree();
      }
    } else {
      alert('Gagal mengubah nama: ' + (json.message || 'Terjadi kesalahan'));
    }
  } catch (error) {
    console.error('Error saat rename:', error);
    alert('Gagal menghubungi server.');
  }
};

const searchQuery = ref('');
const isSearching = ref(false);
const searchResults = ref<FileItem[]>([]);

const performSearch = async () => {
  if (!searchQuery.value || searchQuery.value.trim() === '') {
    clearSearch();
    return;
  }

  isSearching.value = true;
  loadingContents.value = true;
  selectedFolder.value = null;

  try {
    const res = await fetch(`${API_BASE}/search?q=${encodeURIComponent(searchQuery.value)}`);
    const json = await res.json();
    if (json.success) {
      searchResults.value = json.data;
    }
  } catch (error) {
    console.error('Gagal mencari:', error);
  } finally {
    loadingContents.value = false;
  }
};

const clearSearch = () => {
  searchQuery.value = '';
  isSearching.value = false;
  searchResults.value = [];
};

const handleResultClick = async (item: FileItem) => {
  if (item.isFolder) {
    isSearching.value = false;
    searchQuery.value = '';

    selectedFolder.value = item;
    await fetchTree();
    await handleFolderSelect(item);

  } else {
    openFile(item);
  }
};

const openFile = (file: FileItem) => {
  const fileUrl = `${API_BASE}/files/${file.id}/view`;

  window.open(fileUrl, '_blank');
};

onMounted(() => {
  fetchTree();
});
</script>

<style>

body {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

html,
body,
#app {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}

.explorer-container {
  display: flex;
  height: 100vh;
  width: 100vw;
  border-top: 1px solid #ccc;

}

.left-panel {
  width: 300px;
  min-width: 250px;
  border-right: 1px solid #ccc;
  overflow-y: auto;
  background-color: #f9f9f9;
}

.panel-title {
  padding: 10px 15px;
  margin: 0;
  font-size: 14px;
  color: #333;
  border-bottom: 1px solid #ddd;
}

.tree-container {
  padding: 10px;
}

.right-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: #fff;
}

.path-bar {
  padding: 10px 15px;
  background-color: #f0f0f0;
  border-bottom: 1px solid #ddd;
  font-size: 13px;
  color: #555;
}

.content-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  padding: 20px;
}

.content-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 90px;
  padding: 10px;
  border-radius: 4px;
  cursor: pointer;
}

.content-item:hover {
  background-color: #e5f3ff;
}

.content-item .icon {
  font-size: 45px;
}

.content-item .name {
  font-size: 12px;
  margin-top: 8px;
  text-align: center;
  word-break: break-word;
}

.empty-state {
  padding: 20px;
  color: #888;
  font-style: italic;
}
</style>