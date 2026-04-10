import { Elysia, t } from "elysia";
import { cors } from "@elysiajs/cors";
import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { mkdir, unlink } from "node:fs/promises";
import { FileItemRepository } from "./repositories/FileItemRepository";
import { FileItemService } from "./services/FileItemService";

const connectionString = process.env.DATABASE_URL || "mysql://root:@localhost:3306/my_file_explorer_db";
const adapter = new PrismaMariaDb(connectionString);
const db = new PrismaClient({ adapter });

const fileItemRepo = new FileItemRepository(db);
const fileItemService = new FileItemService(fileItemRepo);

await mkdir("./uploads", { recursive: true });

const app = new Elysia()
  .use(cors())
  .group("/api", (app) =>
    app
      .get("/folders/tree", async () => {
        const tree = await fileItemService.getFolderTree();
        return { success: true, data: tree };
      })

      .get("/folders/:id/contents", async ({ params: { id } }) => {
        const folderId = id === "root" ? null : Number(id);
        const contents = await fileItemService.getFolderContents(folderId);
        return { success: true, data: contents };
      })

      .post("/items", async ({ body }) => {
        const result = await fileItemService.createFileItem(body.name, body.isFolder, body.parentId);
        return { success: true, data: result };
      }, {
        body: t.Object({
          name: t.String(),
          isFolder: t.Boolean(),
          parentId: t.Nullable(t.Number())
        })
      })

      .post("/upload", async ({ body }) => {
        const file = body.file as File;
        const parentIdRaw = body.parentId as string | null;
        const parentId = (!parentIdRaw || parentIdRaw === 'null') ? null : Number(parentIdRaw);

        if (!file) throw new Error("File tidak terdeteksi!");

        const path = `./uploads/${file.name}`;
        await Bun.write(path, file);

        const result = await fileItemService.createFileItem(file.name, false, parentId);
        return { success: true, data: result };
      })

      .delete("/items/:id", async ({ params: { id } }) => {
        const itemId = Number(id);

        const item = await fileItemService.getFileItemById(itemId);
        if (!item) throw new Error("Data tidak ditemukan");

        if (!item.isFolder) {
          try {
            await unlink(`./uploads/${item.name}`);
          } catch (e) {
            console.log("File fisik tidak ditemukan, lanjut menghapus record database...");
          }
        }

        await fileItemService.deleteFileItem(itemId);

        return { success: true, message: "Item berhasil dihapus" };
      })

      .get("/search", async ({ query }) => {
        const keyword = query.q as string;

        if (!keyword) {
          return { success: true, data: [] };
        }

        const results = await fileItemService.searchItems(keyword);
        return { success: true, data: results };
      })

      .get("/files/:id/view", async ({ params, set }) => {
        try {
          const fileId = Number(params.id);
          const file = await fileItemService.getFileItemById(fileId);

          if (!file) {
            set.status = 404;
            return { success: false, message: "File tidak ditemukan di database" };
          }

          if (file.isFolder) {
            set.status = 400;
            return { success: false, message: "ID ini adalah folder, bukan file" };
          }

          const filePath = `./uploads/${file.name}`;
          const bunFile = Bun.file(filePath);

          if (!(await bunFile.exists())) {
            set.status = 404;
            return { success: false, message: "File fisik tidak ditemukan di server" };
          }

          return bunFile;
        } catch (error) {
          console.error(error);
          set.status = 500;
          return { success: false, message: "Terjadi kesalahan server" };
        }
      })

      .put("/items/:id", async ({ params, body }) => {
        const id = Number(params.id);
        const { name } = body as { name: string };

        if (!name) return { success: false, message: "Nama tidak boleh kosong" };

        const updatedItem = await fileItemService.updateItem(id, name);

        return { success: true, data: updatedItem };
      })
  )
  .listen(3000);

console.log(`Backend API berjalan di ${app.server?.hostname}:${app.server?.port}`);