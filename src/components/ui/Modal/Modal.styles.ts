import { ModalSize } from "./Modal.types";

const baseStyles = "fixed inset-0 z-50 overflow-y-auto";

const overlayStyles =
  "fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity";

const containerStyles =
  "flex min-h-screen items-center justify-center p-4 text-center";

const contentStyles =
  "relative transform overflow-hidden rounded-lg bg-background/95 backdrop-blur-sm text-left shadow-xl transition-all border border-border";

const sizes: Record<ModalSize, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
  full: "max-w-full",
};

const headerStyles =
  "flex items-center justify-between border-b border-border px-4 py-3";

const titleStyles = "text-lg font-medium text-foreground";

const closeButtonStyles =
  "rounded-md text-muted-foreground hover:text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2";

const bodyStyles = "px-4 py-3";

const footerStyles = "border-t border-border px-4 py-3";

export const modalStyles = {
  base: baseStyles,
  overlay: overlayStyles,
  container: containerStyles,
  content: contentStyles,
  sizes,
  header: headerStyles,
  title: titleStyles,
  closeButton: closeButtonStyles,
  body: bodyStyles,
  footer: footerStyles,
};
