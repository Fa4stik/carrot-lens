"use client";

import { Button as HeroButton, ButtonProps } from "@heroui/react";

export const Button = ({
  children,
  ...props
}: { children: React.ReactNode } & ButtonProps) => {
  return (
    <HeroButton color="primary" {...props}>
      {children}
    </HeroButton>
  );
};
