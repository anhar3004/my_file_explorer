import { FileItemRepository } from "../repositories/FileItemRepository";

export class FileItemService {
  constructor(private repo: FileItemRepository) { }

  async getFolderTree() {
    const folders = await this.repo.getAllFolders();
    const folderMap = new Map();
    const tree: any[] = [];

    folders.forEach(folder => {
      folderMap.set(folder.id, { ...folder, children: [] });
    });

    folders.forEach(folder => {
      const node = folderMap.get(folder.id);
      if (folder.parentId === null) {
        tree.push(node);
      } else {
        const parentNode = folderMap.get(folder.parentId);
        if (parentNode) {
          parentNode.children.push(node);
        }
      }
    });

    return tree;
  }

  async getFolderContents(folderId: number | null) {
    return this.repo.getChildrenByParentId(folderId);
  }

  async createFileItem(name: string, isFolder: boolean, parentId: number | null) {
    return this.repo.createFileItem({ name, isFolder, parentId });
  }

  async updateItem(id: number, name: string) {
    return this.repo.updateItem(id, name);
  }

  async deleteFileItem(id: number) {
    return this.repo.deleteFileItem(id);
  }

  async getFileItemById(id: number) {
    return this.repo.getFileItemById(id);
  }

  async searchItems(keyword: string) {
    return this.repo.searchItems(keyword);
  }

}