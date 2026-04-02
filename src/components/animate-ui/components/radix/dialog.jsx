import * as React from 'react';
import { XIcon } from 'lucide-react';

import {
  Dialog as DialogPrimitive,
  DialogContent as DialogContentPrimitive,
  DialogDescription as DialogDescriptionPrimitive,
  DialogFooter as DialogFooterPrimitive,
  DialogHeader as DialogHeaderPrimitive,
  DialogTitle as DialogTitlePrimitive,
  DialogTrigger as DialogTriggerPrimitive,
  DialogPortal as DialogPortalPrimitive,
  DialogOverlay as DialogOverlayPrimitive,
  DialogClose as DialogClosePrimitive,
} from '@/components/animate-ui/primitives/radix/dialog';
import { cn } from '@/lib/utils';

function Dialog(props) {
  return <DialogPrimitive {...props} />;
}

function DialogTrigger(props) {
  return <DialogTriggerPrimitive {...props} />;
}

function DialogClose(props) {
  return <DialogClosePrimitive {...props} />;
}

function DialogOverlay({
  className,
  ...props
}) {
  return (<DialogOverlayPrimitive className={cn('fixed inset-0 z-50 bg-black/40 backdrop-blur-sm', className)} {...props} />);
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  ...props
}) {
  return (
    <DialogPortalPrimitive>
      <DialogOverlay />
      {/* dark:bg-black/30 dark:border-white/10 */}
      <DialogContentPrimitive
        // style={{ boxShadow: " rgba(0, 0, 0, 0.25) 0px 54px 55px, var(--primary) 0px -1px 30px, var(--primary) 0px 4px 6px, rgba(0, 0, 0, 0.17) 0px 12px 13px, rgba(0, 0, 0, 0.09) 0px -3px 5px" }}
        className={cn(
          ' fixed top-[50%] left-[50%] z-50  w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%]  rounded-xl border  shadow-lg sm:max-w-lg bg-white/10  backdrop-blur-xs border border-white/20 shadow-2xl  text-foreground  flex flex-col max-h-[90vh] sm:max-h-[80vh] p-0 overflow-hidden',
          className
        )}
        {...props}>
        {children}
        {showCloseButton && (
          <DialogClosePrimitive
            className="ring-offset-background focus:ring-ring data-[state=open]:bg-accent data-[state=open]:text-muted-foreground absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4">
            <XIcon />
            <span className="sr-only">Close</span>
          </DialogClosePrimitive>
        )}
      </DialogContentPrimitive>
    </DialogPortalPrimitive >
  );
}

function DialogHeader({ className, ...props }) {
  return (
    <DialogHeaderPrimitive
      className={cn(
        `
         shrink-0
        px-6 py-4
        bg-white/10 backdrop-blur
        border-b
        `,
        className
      )}
      {...props}
    />
  );
}


function DialogFooter({ className, ...props }) {
  return (
    <DialogFooterPrimitive
      className={cn(
        `
        s hrink-0
        px-6 py-4
        bg-white/10 backdrop-blur
        border-t
        flex justify-center
        `,
        className
      )}
      {...props}
    />
  );
}



function DialogTitle({
  className,
  ...props
}) {
  return (
    <DialogTitlePrimitive
      className={cn('text-lg leading-none font-semibold', className)}
      {...props} />
  );
}

function DialogDescription({
  className,
  ...props
}) {
  return (<DialogDescriptionPrimitive className={cn('text-muted-foreground text-sm', className)} {...props} />);
}

function DialogBody({ className, ...props }) {
  return (
    <div
      className={cn(
        `
          flex-1
  overflow-y-auto
  px-6 py-4
        overscroll-contain 
        `,
        className
      )}
      {...props}
    />
  );
}



export { Dialog, DialogTrigger, DialogClose, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogBody, DialogDescription };
