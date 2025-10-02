"use client";

import { useParams } from "next/navigation";
import { Button } from "@/shared/ui/Button";
import { H1 } from "@/shared/ui/Typography";
import { MockDoc } from "../../../shared/assets/images";
import Image from "next/image";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { api } from "../../../shared/api/instance";

const MAX_SCALE = 5.5;
const MIN_SCALE = 0.5;
const SCALE_FACTOR = 0.001;

const tags = ["Tag 1", "Tag 2", "Tag 3", "Tag 4", "Tag 5", "Tag 6", "Tag 7"];

const Tag = ({ children }: { children: React.ReactNode }) => {
  return (
    <p className="text-base-white w-full hover:bg-base-white/10 p-2 rounded-lg">
      {children}
    </p>
  );
};

export default function ViewDoc() {
  const { id } = useParams();

  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const constraintsRef = useRef<HTMLDivElement>(null);
  const docRef = useRef<HTMLDivElement>(null);

  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    api.get<{ files: { path: string }[] }>(`/getDoc?id=${id}`).then((res) => {
      setUrl(res.data.files[0].path);
    });
  }, []);

  return (
    <main className="flex flex-col gap-5 h-full">
      <div>
        <Link href="/">
          <Button size="lg">Назад</Button>
        </Link>
      </div>
      <H1>Документ {id}</H1>
      <div className="flex gap-5 h-full">
        <motion.div
          className="w-3/4 border border-base-white rounded-2xl overflow-hidden select-none"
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
            <div className="absolute top-0 left-0 w-full h-full"></div>
            {url && (
              <img
                src={url}
                alt="document"
                onDragStart={(e) => e.preventDefault()}
              />
            )}
          </motion.div>
        </motion.div>
        <div className="border border-base-white w-1/4 rounded-2xl p-3">
          {tags.map((tag) => (
            <Tag key={tag}>{tag}</Tag>
          ))}
        </div>
      </div>
    </main>
  );
}
