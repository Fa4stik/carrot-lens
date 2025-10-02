import { MockDoc } from "../../assets/images";
import { H2 } from "../Typography/Heading";
import { P } from "../Typography/Paragraph";
import Image from "next/image";
import Link from "next/link";
import { Image as HeroImage } from "@heroui/react";
import { TrashIcon } from "@heroicons/react/24/outline";

export const Document = ({
  title,
  desc,
  img,
  href,
  onDelete,
}: {
  title: string;
  desc: string;
  img?: string;
  href: string;
  onDelete: () => void;
}) => {
  return (
    <Link href={href}>
      <div className="flex gap-5 p-3 rounded-2xl bg-base-white/10 shadow-lg relative">
        <TrashIcon
          className="size-10 absolute top-3 right-3 hover:text-danger"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onDelete();
          }}
        />
        <HeroImage
          isZoomed
          src={img || MockDoc.src}
          alt="logo"
          width={300}
          height={200}
          className="rounded-2xl"
        />
        <div className="flex flex-col gap-3">
          <H2>{title}</H2>
          <P>{desc}</P>
        </div>
      </div>
    </Link>
  );
};
