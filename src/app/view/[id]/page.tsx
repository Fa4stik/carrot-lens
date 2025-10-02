"use client";

import { useParams } from "next/navigation";
import { Button } from "@/shared/ui/Button";
import { H1 } from "@/shared/ui/Typography";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { api } from "@/shared/api/instance";
import clsx from "clsx";
import { Pagination } from "@heroui/react";

const MAX_SCALE = 5.5;
const MIN_SCALE = 0.5;
const SCALE_FACTOR = 0.001;

const Tag = ({
  children,
  isFocus,
  onEnter,
  onClick,
  onHover,
  onLeave,
}: {
  children: React.ReactNode;
  isFocus?: boolean;
  onEnter?: (newText: string) => void;
  onClick?: () => void;
  onHover?: () => void;
  onLeave?: () => void;
}) => {
  const [editValue, setEditValue] = useState(String(children));

  useEffect(() => {
    setEditValue(String(children));
  }, [children]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      onEnter?.(editValue);
    }
  };

  if (isFocus) {
    return (
      <input
        type="text"
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => onEnter?.(editValue)}
        className="text-base-white w-full bg-base-white/10 p-2 rounded-lg outline-none border-2 border-base-white/30 focus:border-base-white/60"
        autoFocus
      />
    );
  }

  return (
    <p
      className="text-base-white w-full hover:bg-base-white/10 p-2 rounded-lg"
      onClick={onClick}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
    >
      {children}
    </p>
  );
};

type Bbox = {
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  prob: number;
  id: string;
};

type File = {
  id: string;
  path: string;
  photos: Bbox[];
};

export default function ViewDoc() {
  const { id } = useParams();

  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const constraintsRef = useRef<HTMLDivElement>(null);
  const docRef = useRef<HTMLDivElement>(null);

  const [url, setUrl] = useState<string | null>(null);
  const [bboxes, setBboxes] = useState<Bbox[]>([]);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [files, setFiles] = useState<File[]>([]);

  useEffect(() => {
    api
      .get<{
        files: {
          id: string;
          path: string;
          photos: Bbox[];
        }[];
      }>(`/getDoc?id=${id}`)
      .then((res) => {
        setUrl(res.data.files[0].path);
        setBboxes(res.data.files[0].photos);
        setFiles(res.data.files);
      });
  }, []);

  return (
    <main className="flex flex-col gap-5 max-h-[calc(100vh-100px)] overflow-hidden px-5 py-3">
      <div>
        <Link href="/">
          <Button size="lg">Назад</Button>
        </Link>
      </div>
      <H1>Документ {id}</H1>
      <div className="flex gap-5 ">
        <div className="w-3/4 flex flex-col h-[70vh]">
          <motion.div
            className="border border-base-white rounded-2xl overflow-hidden select-none flex-1 h-full"
            ref={constraintsRef}
            onWheel={({ deltaY, clientX, clientY, currentTarget }) => {
              const rect = currentTarget.getBoundingClientRect();
              const cursorX = clientX - rect.left;
              const cursorY = clientY - rect.top;

              const [fn, MIN_MAX] =
                deltaY > 0 ? [Math.max, MIN_SCALE] : [Math.min, MAX_SCALE];

              const newScale = fn(scale - deltaY * SCALE_FACTOR, MIN_MAX);
              const scaleDiff = newScale - scale;

              const newOffsetX =
                offset.x - (cursorX - offset.x) * (scaleDiff / scale);
              const newOffsetY =
                offset.y - (cursorY - offset.y) * (scaleDiff / scale);

              setScale(newScale);
              setOffset({ x: newOffsetX, y: newOffsetY });
            }}
            onPan={(_e, { delta: { x, y } }) => {
              setOffset({
                x: offset.x + x,
                y: offset.y + y,
              });
            }}
            dragMomentum={false}
          >
            <motion.div
              ref={docRef}
              className="origin-top-left relative"
              style={{
                x: offset.x,
                y: offset.y,
                scale,
              }}
            >
              <div className="absolute top-0 left-0 z-10 w-full h-full before:relative before:block before:w-full before:h-full">
                {bboxes.map((bbox) => (
                  <div
                    key={bbox.text}
                    className={clsx("absolute top-0 left-0 w-full h-full", {
                      "hover:border hover:border-green-400": bbox.prob >= 0.8,
                      "hover:border hover:border-yellow-400":
                        bbox.prob < 0.8 && bbox.prob >= 0.3,
                      "hover:border hover:border-red-400": bbox.prob <= 0.3,
                      "border border-green-400":
                        [hoveredId, focusId].includes(bbox.id) &&
                        bbox.prob >= 0.8,
                      "border border-yellow-400":
                        [hoveredId, focusId].includes(bbox.id) &&
                        bbox.prob < 0.8 &&
                        bbox.prob >= 0.3,
                      "border border-red-400":
                        [hoveredId, focusId].includes(bbox.id) &&
                        bbox.prob <= 0.3,
                    })}
                    onClick={() => setFocusId(bbox.id)}
                    style={{
                      left: bbox.x,
                      top: bbox.y,
                      width: bbox.width,
                      height: bbox.height,
                    }}
                  />
                ))}
              </div>
              {url && (
                <img
                  src={url}
                  alt="document"
                  onDragStart={(e) => e.preventDefault()}
                />
              )}
            </motion.div>
          </motion.div>
          <Pagination
            isCompact
            showControls
            initialPage={page}
            total={files.length}
            onChange={(page) => {
              setPage(page);
              setUrl(files[page - 1].path);
              setBboxes(files[page - 1].photos);
            }}
            className="mt-3 w-full flex justify-center"
          />
        </div>
        <div className="border border-base-white w-1/4 rounded-2xl p-3 overflow-auto">
          {bboxes.map((bbox) => (
            <Tag
              key={bbox.id}
              isFocus={focusId === bbox.id}
              onEnter={(newText) => {
                setFocusId(null);
                setHoveredId(null);
                setBboxes((b) =>
                  b.map((b) => (b.id === bbox.id ? { ...b, text: newText } : b))
                );
                api.post("/updateBbox", {
                  id: bbox.id,
                  text: newText,
                });
              }}
              onClick={() => setFocusId(bbox.id)}
              onHover={() => setHoveredId(bbox.id)}
              onLeave={() => setHoveredId(null)}
            >
              {bbox.text}
            </Tag>
          ))}
        </div>
      </div>
    </main>
  );
}
