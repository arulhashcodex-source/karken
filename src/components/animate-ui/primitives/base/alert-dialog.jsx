'use client';;
import * as React from 'react';
import { AlertDialog as AlertDialogPrimitive } from '@base-ui-components/react/alert-dialog';
import { AnimatePresence, motion } from 'motion/react';

import { useControlledState } from '@/hooks/use-controlled-state';
import { getStrictContext } from '@/lib/get-strict-context';

const [AlertDialogProvider, useAlertDialog] =
  getStrictContext('AlertDialogContext');

function AlertDialog(props) {
  const [isOpen, setIsOpen] = useControlledState({
    value: props?.open,
    defaultValue: props?.defaultOpen,
    onChange: props?.onOpenChange,
  });

  return (
    <AlertDialogProvider value={{ isOpen, setIsOpen }}>
      <AlertDialogPrimitive.Root data-slot="alert-dialog" {...props} onOpenChange={setIsOpen} />
    </AlertDialogProvider>
  );
}

function AlertDialogTrigger(props) {
  return (<AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />);
}

function AlertDialogPortal(props) {
  const { isOpen } = useAlertDialog();

  return (
    <AnimatePresence>
      {isOpen && (
        <AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" keepMounted {...props} />
      )}
    </AnimatePresence>
  );
}

function AlertDialogBackdrop({
  transition = { duration: 0.2, ease: 'easeInOut' },
  ...props
}) {
  return (
    <AlertDialogPrimitive.Backdrop
      data-slot="alert-dialog-backdrop"
      render={
        <motion.div
          key="alert-dialog-backdrop"
          initial={{ opacity: 0, filter: 'blur(4px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, filter: 'blur(4px)' }}
          transition={transition}
          {...props} />
      } />
  );
}

function AlertDialogPopup({
  from = 'top',
  initialFocus,
  finalFocus,
  transition = { type: 'spring', stiffness: 150, damping: 25 },
  ...props
}) {
  const initialRotation =
    from === 'bottom' || from === 'left' ? '20deg' : '-20deg';
  const isVertical = from === 'top' || from === 'bottom';
  const rotateAxis = isVertical ? 'rotateX' : 'rotateY';

  return (
    <AlertDialogPrimitive.Popup
      initialFocus={initialFocus}
      finalFocus={finalFocus}
      render={
        <motion.div
          key="alert-dialog-popup"
          data-slot="alert-dialog-popup"
          initial={{
            opacity: 0,
            filter: 'blur(4px)',
            transform: `perspective(500px) ${rotateAxis}(${initialRotation}) scale(0.8)`,
          }}
          animate={{
            opacity: 1,
            filter: 'blur(0px)',
            transform: `perspective(500px) ${rotateAxis}(0deg) scale(1)`,
          }}
          exit={{
            opacity: 0,
            filter: 'blur(4px)',
            transform: `perspective(500px) ${rotateAxis}(${initialRotation}) scale(0.8)`,
          }}
          transition={transition}
          {...props} />
      } />
  );
}

function AlertDialogClose(props) {
  return (<AlertDialogPrimitive.Close data-slot="alert-dialog-close" {...props} />);
}

function AlertDialogHeader(props) {
  return <div data-slot="alert-dialog-header" {...props} />;
}

function AlertDialogFooter(props) {
  return <div data-slot="alert-dialog-footer" {...props} />;
}

function AlertDialogTitle(props) {
  return (<AlertDialogPrimitive.Title data-slot="alert-dialog-title" {...props} />);
}

function AlertDialogDescription(props) {
  return (<AlertDialogPrimitive.Description data-slot="alert-dialog-description" {...props} />);
}

export { AlertDialog, AlertDialogPortal, AlertDialogBackdrop, AlertDialogClose, AlertDialogTrigger, AlertDialogPopup, AlertDialogHeader, AlertDialogFooter, AlertDialogTitle, AlertDialogDescription, useAlertDialog };
