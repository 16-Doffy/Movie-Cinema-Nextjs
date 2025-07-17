import { ModalSize } from "./Modal.types";

const baseStyles = "fixed inset-0 z-50 overflow-y-auto";

const overlayStyles =
  "fixed inset-0 bg-black/60 backdrop-blur-md transition-all duration-300 ease-out";

const containerStyles =
  "flex min-h-screen items-center justify-center p-4 text-center";

const contentStyles =
  "relative transform overflow-hidden rounded-xl bg-background/80 backdrop-blur-xl text-left shadow-2xl shadow-black/25 transition-all duration-300 ease-out border border-white/20 dark:border-white/10";

const sizes: Record<ModalSize, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
  full: "max-w-full",
};

const headerStyles =
  "flex items-center justify-between border-b border-white/20 dark:border-white/10 px-6 py-4 bg-background/40 backdrop-blur-sm";

const titleStyles = "text-xl font-bold text-foreground bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text tracking-tight";

const closeButtonStyles =
  "rounded-lg p-1 text-muted-foreground hover:text-foreground hover:bg-white/10 dark:hover:bg-white/5 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 focus:ring-offset-transparent transition-all duration-200";

const bodyStyles = "px-6 py-4 bg-background/20 backdrop-blur-sm";

const footerStyles =
  "border-t border-white/20 dark:border-white/10 px-6 py-4 bg-background/40 backdrop-blur-sm";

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
