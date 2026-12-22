import { Dialog, DialogContent, DialogTitle }
    from "./ui/dialog";


function ActivityHistoryDialog({ open, onOpenChange }) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogTitle>
                    Activity History
                </DialogTitle>

                <p className="text-gray-500 mt-2 text-sm">
                    Check your activity</p>
            </DialogContent>

        </Dialog>
    )

};

export default ActivityHistoryDialog;