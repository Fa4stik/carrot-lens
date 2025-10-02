"use client";

import {
  Modal,
  ModalContent,
  ModalHeader,
  Select,
  SelectItem,
  ModalBody,
  ModalFooter,
  Textarea,
  Checkbox,
  Listbox,
  ListboxItem,
} from "@heroui/react";
import { Input, Form } from "@heroui/react";
import { H2, H3, P } from "@/shared/ui/Typography";
import { Button } from "@/shared/ui/Button";
import Card from "@/shared/ui/Card";
import { useDisclosure } from "@heroui/react";
import { ArrowUpOnSquareStackIcon } from "@heroicons/react/24/outline";
import { useEffect, useState } from "react";
import { api } from "../shared/api/instance";

const supportedFiles = ["JPG", "JPEG", "TIFF", "PDF"];

type DocumentFile = {
  id: string;
  path: string;
  documentId: string;
};
type Document = {
  id: string;
  title: string;
  description: string;
  files: DocumentFile[];
  createdAt: string;
  updatedAt: string;
};
export default function Home() {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [errors, setErrors] = useState<
    | {
        title?: string;
        description?: string;
        file?: string;
      }
    | undefined
  >();
  const [isLoading, setIsLoading] = useState(false);
  const [isFolder, setIsFolder] = useState(false);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [searchType, setSearchType] = useState<"title" | "description">(
    "title"
  );
  const [searchValue, setSearchValue] = useState("");
  const [searchResults, setSearchResults] = useState<Document[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  useEffect(() => {
    api.get<Document[]>("/getDocs").then((res) => {
      setDocuments(res.data);
      setSearchResults(res.data);
    });
  }, []);

  return (
    <main className="flex gap-10">
      <div className="p-3 rounded-2xl bg-base-white/10 w-1/4 h-fit">
        <Button className="mb-3 w-full" size="lg" onPress={onOpen}>
          Новый документ
        </Button>
        <H3>Тип поиска</H3>
        <Select
          label="Выберите фильтр"
          className="mt-3"
          value={searchType}
          items={[
            {
              key: "title",
              label: "Название",
              value: "title",
            },
            {
              key: "description",
              label: "Описание",
              value: "description",
            },
          ]}
          defaultSelectedKeys={["title"]}
          onSelectionChange={(e) => {
            setSearchType(e.currentKey as "title" | "description");
          }}
        >
          {(item) => <SelectItem key={item.key}>{item.label}</SelectItem>}
        </Select>
      </div>
      <div className="flex flex-col gap-5 w-full">
        <div className="flex gap-5 items-center">
          <Input
            label="Поиск"
            variant="bordered"
            size="lg"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
          />
          <Button
            size="lg"
            onPress={() => {
              if (searchType === "title") {
                setSearchResults(
                  documents.filter((doc) =>
                    doc.title.toLowerCase().includes(searchValue.toLowerCase())
                  )
                );
                return;
              }
              setSearchResults(
                documents.filter((doc) =>
                  doc.description
                    .toLowerCase()
                    .includes(searchValue.toLowerCase())
                )
              );
            }}
          >
            Найти
          </Button>
        </div>
        <div className="flex flex-col gap-5">
          {searchResults.length > 0 ? (
            searchResults.map((doc) => (
              <Card.Document
                key={doc.id}
                title={doc.title}
                desc={doc.description}
                img={doc.files[0].path}
                href={`/view/${doc.id}`}
                onDelete={() => {
                  api.delete(`/deleteDoc/${doc.id}`).then(() => {
                    setDocuments(documents.filter((d) => d.id !== doc.id));
                  });
                }}
              />
            ))
          ) : (
            <H2>Ничего не найдено</H2>
          )}
        </div>
      </div>
      <Modal isOpen={isOpen} onOpenChange={onOpenChange} placement="top-center">
        <ModalContent>
          {(onClose) => (
            <>
              <Form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const formData = new FormData(
                    e.currentTarget as HTMLFormElement
                  );
                  const files = formData.getAll("file") as File[];
                  const filteredFiles = files.filter(
                    (file) =>
                      file.size > 0 &&
                      supportedFiles.some((ext) =>
                        file.name
                          .toLowerCase()
                          .endsWith(`.${ext.toLowerCase()}`)
                      )
                  );

                  if (filteredFiles.length === 0) {
                    setErrors({
                      file: "Необходимо выбрать хотя бы один файл",
                    });
                    return;
                  }

                  setErrors(undefined);
                  setIsLoading(true);

                  api
                    .post("/createDoc", formData)
                    .then((res) => {
                      console.log(res.data);
                      onOpenChange();
                      setDocuments([...documents, res.data]);
                    })
                    .catch((err) => setErrors(err.error))
                    .finally(() => {
                      setIsLoading(false);
                    });
                }}
                validationErrors={errors}
              >
                <ModalHeader>
                  <H2>Создание документа</H2>
                </ModalHeader>
                <ModalBody className="w-full">
                  <Input
                    label="Название документа"
                    variant="bordered"
                    name="title"
                    isRequired
                    errorMessage="Название документа не может быть пустым"
                  />
                  <Textarea
                    label="Описание документа"
                    variant="bordered"
                    rows={3}
                    name="description"
                    isRequired
                    errorMessage="Описание документа не может быть пустым"
                  />
                  <Checkbox
                    defaultSelected={isFolder}
                    size="md"
                    onValueChange={setIsFolder}
                  >
                    Загрузить папку
                  </Checkbox>
                  <label
                    htmlFor="file"
                    className="h-40 w-full select-none p-5 rounded-2xl border border-base-white/20 hover:border-base-white/50 flex flex-col items-center justify-center gap-3"
                  >
                    <ArrowUpOnSquareStackIcon className="size-10" />
                    <input
                      id="file"
                      type="file"
                      name="file"
                      onChange={(e) => {
                        const files = e.target.files;
                        const filteredFiles = Array.from(files ?? []).filter(
                          (file) =>
                            file.size > 0 &&
                            supportedFiles.some((ext) =>
                              file.name
                                .toLowerCase()
                                .endsWith(`.${ext.toLowerCase()}`)
                            )
                        );
                        setUploadedFiles(filteredFiles);
                      }}
                      accept={supportedFiles
                        .map((file) => `.${file.toLowerCase()}`)
                        .join(", ")}
                      hidden
                      multiple
                      {...(isFolder
                        ? {
                            webkitdirectory: "true",
                            directory: "true",
                          }
                        : {})}
                    />
                    <p className="text-sm text-center">
                      Выберите {isFolder ? "папку" : "файлы"} (
                      {supportedFiles
                        .map((file) => `.${file.toLowerCase()}`)
                        .join(", ")}
                      ).{" "}
                      {uploadedFiles.length > 0 &&
                        "Загруженные файлы будут заменены"}
                    </p>
                  </label>
                  {uploadedFiles.length > 0 && (
                    <Listbox
                      isVirtualized
                      label={"Выберите файлы"}
                      virtualization={{
                        maxListboxHeight: 150,
                        itemHeight: 40,
                      }}
                    >
                      {uploadedFiles.map((file) => (
                        <ListboxItem key={file.name}>{file.name}</ListboxItem>
                      ))}
                    </Listbox>
                  )}
                  {errors?.file && (
                    <p className="text-sm text-red-500">{errors.file}</p>
                  )}
                </ModalBody>
                <ModalFooter>
                  <Button
                    onPress={() => {
                      setUploadedFiles([]);
                      onClose();
                    }}
                    color="danger"
                    isDisabled={isLoading}
                  >
                    Отмена
                  </Button>
                  <Button type="submit" isLoading={isLoading}>
                    {isLoading ? "Загрузка..." : "Создать"}
                  </Button>
                </ModalFooter>
              </Form>
            </>
          )}
        </ModalContent>
      </Modal>
    </main>
  );
}
