import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/entities/Db";
import { mkdir, writeFile, rename } from "fs/promises";
import path from "path";
import { fromPath } from "pdf2pic";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const files = formData.getAll("file") as File[];

    if (!title || !description) {
      return NextResponse.json(
        {
          error: {
            title: "Обязательное поле",
            description: "Обязательное поле",
          },
        },
        { status: 400 }
      );
    }

    if (files.length === 0) {
      return NextResponse.json(
        { error: { file: "Необходимо загрузить хотя бы один файл" } },
        { status: 400 }
      );
    }

    // Создаём уникальную папку для документа
    const folderName = `${Date.now()}_${title}`;
    const uploadDir = path.join(process.cwd(), "public", "files", folderName);

    // Проверяем существование и создаём директорию если её нет
    await mkdir(uploadDir, { recursive: true });

    const savedFiles = await Promise.all(
      files.map(async (file) => {
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Извлекаем только имя файла без пути (на случай загрузки папки)
        const fileName = path.basename(file.name);
        const filePath = path.join(uploadDir, fileName);
        await writeFile(filePath, buffer);

        // Сохраняем относительный путь для веб-доступа
        const relativePath = `/files/${folderName}/${fileName}`;

        return {
          name: fileName,
          path: relativePath,
          size: file.size,
          type: file.type,
          fullPath: filePath,
        };
      })
    );

    // Обрабатываем PDF файлы - разбиваем на страницы
    const fileRecords = [];
    for (const savedFile of savedFiles) {
      const isPDF =
        savedFile.type === "application/pdf" ||
        savedFile.name.toLowerCase().endsWith(".pdf");

      if (!isPDF) {
        fileRecords.push({
          path: savedFile.path,
        });
        continue;
      }

      const convert = fromPath(savedFile.fullPath, {
        density: 150,
        saveFilename: path.parse(savedFile.name).name,
        savePath: uploadDir,
        format: "jpg",
        quality: 100,
      });

      try {
        // Получаем количество страниц, конвертируя весь PDF
        // pdf2pic сохраняет файлы на диск автоматически
        const pdfPages = await convert.bulk(-1, { responseType: "image" });

        // Создаём записи для каждой страницы
        // pdf2pic создает файлы в формате {saveFilename}.{page}.jpg, переименовываем в дефис
        for (const page of pdfPages) {
          const baseName = path.parse(savedFile.name).name;
          const oldFileName = `${baseName}.${page.page}.jpg`;
          const newFileName = `${baseName}-${page.page}.jpg`;

          const oldFilePath = path.join(uploadDir, oldFileName);
          const newFilePath = path.join(uploadDir, newFileName);

          // Переименовываем файл с точки на дефис
          await rename(oldFilePath, newFilePath);

          const pageRelativePath = `/files/${folderName}/${newFileName}`;

          fileRecords.push({
            path: pageRelativePath,
          });
        }
      } catch (error) {
        console.error(`Ошибка при конвертации PDF ${savedFile.name}:`, error);
        // Если конвертация не удалась, сохраняем сам PDF
        fileRecords.push({
          path: savedFile.path,
        });
      }
    }

    const document = await prisma.document.create({
      data: {
        title,
        description,
        files: {
          create: fileRecords,
        },
      },
      include: {
        files: true,
      },
    });

    // Добавляем мок-данные для распознанных областей на каждом изображении
    const mockPhotos = document.files.flatMap((file, fileIndex) => {
      // Для каждого файла создаём 2-3 мок-области с "распознанным" текстом
      return [
        {
          fileId: file.id,
          x: 50 + fileIndex * 10,
          y: 100 + fileIndex * 15,
          width: 200,
          height: 40,
          text: `Распознанный текст ${fileIndex + 1}.1`,
          prob: 0.95,
          path: file.path,
        },
        {
          fileId: file.id,
          x: 300 + fileIndex * 10,
          y: 200 + fileIndex * 15,
          width: 250,
          height: 50,
          text: `Распознанный текст ${fileIndex + 1}.2`,
          prob: 0.92,
          path: file.path,
        },
        {
          fileId: file.id,
          x: 100 + fileIndex * 10,
          y: 350 + fileIndex * 15,
          width: 180,
          height: 35,
          text: `Распознанный текст ${fileIndex + 1}.3`,
          prob: 0.88,
          path: file.path,
        },
      ];
    });

    // Создаём все мок-данные Photo одним запросом
    await prisma.photo.createMany({
      data: mockPhotos,
    });

    return NextResponse.json(document);
  } catch (error) {
    console.error("Ошибка при загрузке файлов:", error);
    return NextResponse.json(
      { error: "Ошибка при загрузке файлов" },
      { status: 500 }
    );
  }
}
