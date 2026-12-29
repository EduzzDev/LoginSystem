import { Dialog, DialogContent, DialogTitle, DialogCloser }
    from "./ui/dialog";
import { useState } from "react";
import RecentActivities from "./RecentActivities";
import { useNotifications } from "../context/useNotifications";
import { ChevronLeft, ChevronRight, X } from "lucide-react"

function ActivityHistoryDialog({ open, onOpenChange }) {
    const [search, setSearch] = useState("");
    const { notifications, loading } = useNotifications();
    const [page, setPage] = useState(1);
    const pageSize = 5;
    const pageCount = Math.max(1, Math.ceil(notifications.length / pageSize));
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <div className="flex items-center justify-between gap-2">
                    <DialogTitle>
                        <h1 className="text-xl font-bold tracking-wider">Activity History</h1>
                    </DialogTitle>
                    <DialogCloser asChild>
                        <button aria-label="Close" type="button" className="w-8 h-8 rounded-lg text-red-600
                               py-1 flex justify-center
                               hover:bg-[#30243B] bg-gray-700 border border-gray-700
                             cursor-pointer">
                            <X />
                        </button>
                    </DialogCloser>
                </div>

                <p className="text-gray-500 mt-2 text-md font-medium tracking-wider">
                    Check your activity
                </p>


                <input type="search" value={search} className="z-50 w-full min-w-0 text-gray-300 p-2 
                border border-gray-500 px-4 bg-transparent mr-2 rounded-2xl mt-2"
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search activities..."
                />
                <div className="flex flex-col gap-1 mt-2">
                    <h1 className="mt-2">Recent activities</h1>
                    <span className="mt-2">Filtered results</span>
                    <RecentActivities activities={notifications} loading={loading} page={page} pageSize={pageSize} />
                    <div className="mt-4 flex items-center justify-end">
                        <div className="flex gap-2">
                            <button className="text-sm text-gray-400" type="button flex">
                                Page {page} of {pageCount}
                            </button>
                            <button
                                type="button" className="border border-[#454B56]
                                 disabled:text-[#555B65] hover:bg-[#30243B] hover:border-[#9D00FF]
                                  rounded-lg p-0.5 bg-[#1B1E23]  active:bg-[#9D00FF] active:scale-95
                                  cursor-pointer focus:bg-[#9D00FF]"
                                onClick={() =>
                                    setPage((currentPage) => Math.max(1, currentPage - 1))}
                                disabled={page === 1}>
                                <ChevronLeft />
                            </button>
                            <button type="button" className=" border border-[#454B56] 
                             disabled:bg-[#202329] bg-[#1B1E23]
                            disabled:text-[#555B65] rounded-lg p-0.5 cursor-pointer 
                             hover:bg-[#30243B] hover:border-[#9D00FF] active:bg-[#9D00FF] active:scale-95
                              focus:bg-[#9D00FF]"
                                onClick={() => setPage((currentPage) => Math.min(pageCount, currentPage + 1))}
                                disabled={page === pageCount}>
                                <ChevronRight />
                            </button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog >
    )

};

export default ActivityHistoryDialog;