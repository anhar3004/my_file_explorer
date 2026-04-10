export interface FileItem {
    id: number;
    name: string;
    isFolder: boolean;
    parentId: number | null;
    children?: FileItem[];
}