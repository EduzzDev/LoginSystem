import {
    ShieldAlert, ClipboardList,
    Info
} from "lucide-react";

const notificationModel = {
    security: {
        label: "Security",
        icon: ShieldAlert,
        color: "text-red-400",
        background: "bg-red-500/10",
    },
    task: {
        label: "Expired task",
        icon: ClipboardList,
        color: "text-blue-400",
        background: "bg-blue-500/10",
    },
    system: {
        label: "System",
        icon: Info,
        color: "text-amber-400",
        background: "bg-amber-500/10",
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
                <article className="grid w-68 sm:w-75 min-w-0 grid-cols-[minmax(0,1fr)_2rem] items-center p-1">
                    <div className="flex min-w-0 items-center gap-4 ">
                        <NotificationIcon
                            className={`${style.color} h-7 w-7 shrink-0`}
                            aria-hidden="true"
                        />

                        <h3 className="min-w-0 truncate text-white text-fluid-nav font-medium">
                            {item.title}
                        </h3>
                    </div>

                    <span
                        className={`flex h-7 w-20 shrink-0 items-center justify-center 
                            rounded-xl px-2 text-xs font-medium ${style.color} ${style.background}`}
                    >
                        {style.label}
                    </span>
                </article>
            </>
        )

    })
}

export default RecentActivities;