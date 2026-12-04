// Single source of truth lives in hooks/use-toast.ts so every toast() call
// shares the same store as the <Toaster /> mounted in app/layout.tsx.
export { useToast, toast } from "@/hooks/use-toast"
