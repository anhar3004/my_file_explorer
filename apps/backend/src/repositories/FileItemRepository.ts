import { PrismaClient } from "@prisma/client";

export class FileItemRepository {
  private db: PrismaClient;

  constructor(db: PrismaClient) {
    this.db = db;
  }

  async getAllFolders() {
    return this.db.fileItem.findMany({
      where: { isFolder: true },
      orderBy: { name: 'asc' }
    });
  }

  async getChildrenByParentId(parentId: number | null) {
    return this.db.fileItem.findMany({
      where: { parentId: parentId },
      orderBy: [
        { isFolder: 'desc' },
        { name: 'asc' }
      ]
    });
  }

  async getFileItemById(id: number) {
    return this.db.fileItem.findUnique({ where: { id } });
  }

  async createFileItem(data: { name: string; isFolder: boolean; parentId: number | null }) {
    return this.db.fileItem.create({ data });
  }

  async updateItem(id: number, name: string) {
    return this.db.fileItem.update({
      where: { id },
      data: { name }
    });
  }

  async deleteFileItem(id: number) {
    return this.db.fileItem.delete({ where: { id } });
  }

  async searchItems(keyword: string) {
    return this.db.fileItem.findMany({
      where: {
        name: {
          contains: keyword 
        }
      },
      orderBy: [
        { isFolder: 'desc' },
        { name: 'asc' }
      ]
    });
  }
}