declare module "nextjs-toast-notify" {
  export function showToast(
    message: string,
    options?: {
      duration?: number;
      progress?: boolean;
      position?: string;
      transition?: string;
      icon?: string;
      sound?: boolean;
      style?: React.CSSProperties;
      className?: string;
    }
  ): void;
}
declare module "nextjs-toast-notify" {
  function showToast(message: string, options?: ToastOptions): void;
  namespace showToast {
    function success(message: string, options?: ToastOptions): void;
    function error(message: string, options?: ToastOptions): void;
    // ...otros métodos
  }
}