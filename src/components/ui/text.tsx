import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/shared/lib/utils";
import {
  textVariants,
  type TextVariantProps,
} from "../../components/ui/text-variants";

type TextVariant = NonNullable<TextVariantProps["variant"]>;

const defaultElements: Record<TextVariant, keyof React.JSX.IntrinsicElements> =
  {
    "display-lg": "h1",
    "display-sm": "h2",
    "headline-lg": "h2",
    "headline-md": "h3",
    "title-lg": "h4",
    "title-md": "h5",
    "body-lg": "p",
    "body-md": "p",
    "label-lg": "span",
    "label-md": "span",
    "label-sm": "span",
    caption: "span",
  };

export interface TextProps
  extends React.HTMLAttributes<HTMLElement>, TextVariantProps {
  asChild?: boolean;
}

export function Text({
  className,
  variant = "body-md",
  tone,
  asChild = false,
  ...props
}: TextProps) {
  const Comp: React.ElementType = asChild ? Slot : defaultElements[variant];
  return (
    <Comp
      className={cn(textVariants({ variant, tone, className }))}
      {...props}
    />
  );
}
