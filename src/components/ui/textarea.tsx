import * as React from "react";

import { cn } from "@/lib/utils";
import { fieldClassName } from "@/lib/field-styles";

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(fieldClassName, "min-h-20 px-3 py-2 text-base md:text-sm", className)}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
