
import { useEffect, useRef } from 'react';

function useBottomSheet({ onClose, disabled = false }) {

    const dialogRef = useRef(null);
    const dragStart = useRef(null);
    const backdropPressed = useRef(false);

    // Open native dialog and prevent background scrolling

    useEffect(() => {

        const dialog = dialogRef.current;

        if (!dialog) return;

        const previousOverflow =
            document.body.style.overflow;

        if (!dialog.open) {
            dialog.showModal();
        }

        document.body.style.overflow = 'hidden';

        return () => {

            if (dialog.open) {
                dialog.close();
            }

            document.body.style.overflow =
                previousOverflow;
        };

    }, []);

    // Prevent closing during API submission

    const requestClose = () => {

        if (!disabled) {
            onClose?.();
        }
    };

    // Escape key

    const handleCancel = (event) => {

        event.preventDefault();

        requestClose();
    };

    // Detect a click outside the dialog

    const isOutsideDialog = (event) => {

        const rect =
            event.currentTarget.getBoundingClientRect();

        return (
            event.target === event.currentTarget &&
            (
                event.clientX < rect.left ||
                event.clientX > rect.right ||
                event.clientY < rect.top ||
                event.clientY > rect.bottom
            )
        );
    };

    const handleBackdropPointerDown = (event) => {

        backdropPressed.current =
            isOutsideDialog(event);
    };

    const handleBackdropClick = (event) => {

        const shouldClose =
            backdropPressed.current &&
            isOutsideDialog(event);

        backdropPressed.current = false;

        if (shouldClose) {
            requestClose();
        }
    };

    // ==========================================
    // Mobile swipe-down gesture
    // ==========================================

    const handlePointerDown = (event) => {

        if (disabled || event.button !== 0) return;

        dragStart.current = {
            pointerId: event.pointerId,
            x: event.clientX,
            y: event.clientY
        };

        event.currentTarget.setPointerCapture(
            event.pointerId
        );
    };

    const handlePointerUp = (event) => {

        const start = dragStart.current;

        dragStart.current = null;

        if (
            !start ||
            start.pointerId !== event.pointerId
        ) {
            return;
        }

        const deltaX =
            event.clientX - start.x;

        const deltaY =
            event.clientY - start.y;

        // Close when dragged down by at least 65px

        if (
            deltaY >= 65 &&
            deltaY > Math.abs(deltaX)
        ) {

            requestClose();
        }
    };

    const handlePointerCancel = () => {

        dragStart.current = null;
    };

    return {

        dialogRef,

        requestClose,

        dialogHandlers: {
            onCancel: handleCancel,
            onPointerDown: handleBackdropPointerDown,
            onClick: handleBackdropClick
        },

        handleHandlers: {
            onPointerDown: handlePointerDown,
            onPointerUp: handlePointerUp,
            onPointerCancel: handlePointerCancel,
            onLostPointerCapture: handlePointerCancel
        }
    };
}

export default useBottomSheet;
