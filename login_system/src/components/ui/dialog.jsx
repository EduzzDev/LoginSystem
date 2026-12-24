import * as DialogPrimitive from "@radix-ui/react-dialog";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogCloser = DialogPrimitive.Close;
export const DialogTitle = DialogPrimitive.Title;
export const DialogDescription = DialogPrimitive.Description;

export function DialogContent(
    { children, className = "", ...props }
) {

    return (
        <DialogPrimitive.Portal>

            <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/70"></DialogPrimitive.Overlay>
            <DialogPrimitive.Content
                className=
                {`fixed left-1/2 top-1/2 z-50  w-[calc(100dvw - 2rem)]
                  max-h-[calc(100dvh-2rem)] overflow-y-auto
                  max-w-lg -translate-x-1/2 -translate-y-1/2 
                  rounded-xl border border-gray-700 bg-[#1b1d20] 
                 p-4 sm:p-6 text-white shadow-xl ${className}`}
                {...props}
            >
                {children}

            </DialogPrimitive.Content>
        </DialogPrimitive.Portal >
    )
}