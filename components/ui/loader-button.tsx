// components/ui/loader-button.tsx
"use client";

import * as React from "react";
import { ClipLoader } from "react-spinners";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { LoaderButtonProps } from "@/types/ui";

export const LoaderButton = React.forwardRef<HTMLButtonElement, LoaderButtonProps>(
  (
    { isLoading, loadingText, loaderSize = 16, children, disabled, className, ...props },
    ref
  ) => {
    return (
      <Button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(className)}
        {...props}
      >
        {isLoading && (
          <ClipLoader
            size={loaderSize}
            color="currentColor"
            cssOverride={{ display: "inline-block" }}
            aria-label="Loading"
          />
        )}
        {isLoading && loadingText ? loadingText : children}
      </Button>
    );
  }
);
LoaderButton.displayName = "LoaderButton";