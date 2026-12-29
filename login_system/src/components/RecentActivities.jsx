import {
    ShieldAlert, ClipboardList,
    Info
} from "lucide-react";

const notificationModel = {
    security: {
        label: "Security",
        icon: ShieldAlert,
        color: "text-[#FF6677]",
        background: "bg-[#351F25]",
    },
    tasks: {
        label: "Expired",
        icon: ClipboardList,
        color: "text-blue-400",
        background: "bg-blue-500/10",
    },
    system: {
        label: "System",
        icon: Info,
        color: "text-[#FFB800]",
        background: "bg-[#332B19]",
    }
}
function RecentActivities({ activities, loading, page, pageSize }) {
    const start = (page - 1) * pageSize;
    const unreadFirstNotifications = activities.toSorted((a, b) => {
        const unreadFirst = Number(a.is_read) - Number(b.is_read);
        if (unreadFirst !== 0) return unreadFirst;

        const aTime = Date.parse(a.created_at);
        const bTime = Date.parse(b.created_at);
        const aHasDate = Number.isFinite(aTime);
        const bHasDate = Number.isFinite(bTime);

        if (aHasDate && bHasDate && aTime !== bTime) return bTime - aTime;
        return Number(b.id) - Number(a.id);
    });
    const visibleActivities = unreadFirstNotifications.slice(start, start + pageSize);
    if (loading) return <p>Loading</p>


    return visibleActivities.map((item) => {
        const style = notificationModel[item.type] ?? notificationModel.system;
        const NotificationIcon = style.icon;
        return (
            <>
                <article className="flex w-full min-w-0 items-center gap-2 p-0.5">
                    <div className="flex min-w-0 flex-1 items-center gap-x-2 border
                     border-gray-500 p-1 rounded-2xl">
                        <NotificationIcon
                            className={`${style.color} h-6 w-6 shrink-0 ml-2`}
                            aria-hidden="true"
                        />

                        <h3 className="min-w-0 truncate
                         text-white text-fluid-nav font-medium ">
                            {item.title}
                        </h3>
                    </div>

                    <span
                        className={`flex h-7 w-18 shrink-0 
                            items-center justify-center rounded-xl text-xs
                             font-medium ${style.color} ${style.background}`}
                    >
                        {style.label}
                    </span>
                </article>
            </>
        )

    })
}

export default RecentActivities;