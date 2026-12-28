import { useNotifications } from "../context/useNotifications";
import {
    ShieldAlert, ClipboardList,
    Info, Clock, ChevronDown
} from "lucide-react";
import ActivityImg from "../assets/activityImg.png";

const notificationModel = {
    security: {
        label: "Security",
        icon: ShieldAlert,
        color: "text-red-400",
        background: "bg-red-500/10",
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
        color: "text-amber-400",
        background: "bg-amber-500/10",
    }
}

//formata a hora e verifica a disponibilidade
function formatDate(date) {
    if (!date) return "Date not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Date not available";
    }
    return parsedDate.toLocaleString(navigator.language, {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function RecentNotifications() {
    const { notifications, loading } = useNotifications();
    const unreadFirstNotifications = notifications.toSorted((a, b) => {
        const unreadFirst = Number(a.is_read) - Number(b.is_read);
        if (unreadFirst !== 0) return unreadFirst;

        const aTime = Date.parse(a.created_at);
        const bTime = Date.parse(b.created_at);
        const aHasDate = Number.isFinite(aTime);
        const bHasDate = Number.isFinite(bTime);

        if (aHasDate && bHasDate && aTime !== bTime) return bTime - aTime;
        return Number(b.id) - Number(a.id);
    });
    const recentNotifications = unreadFirstNotifications.splice(0, 3);

    if (loading) return <p>Loading...</p>;

    if (recentNotifications.length === 0) {

        return (
            <>
                <div className="w-full flex flex-col items-center justify-center p-2.5">
                    <img className="w-45" src={ActivityImg} alt="image recent activity" />
                    <h1 className=" font-bold text-fluid-title text-white tracking-wider">
                        No recent activity yet
                    </h1>
                    <h2 className="font-semibold text-gray-500 tracking-wide">
                        Your activity will appear here once you start using the system.
                    </h2>
                </div>
            </>
        )
    }

    return recentNotifications.map((item) => {
        const style = notificationModel[item.type] ?? notificationModel.system;
        const NotificationIcon = style.icon;

        return (
            <article className="  lg:w-155 flex flex-col
            text-fluid-base w-full " key={item.id}>
                <div className="grid grid-cols-[minmax(0,1fr)_auto_auto]
                 md:grid-cols-[minmax(0,1fr)_minmax(0,0.7fr)_auto]
                 items-center gap-x-1 gap-y-2 p-2 min-[380px]:p-3 
                 min-[370px]:gap-4 md:p-2.5 lg:p-4
                 lg:pl-3 lg:ml-4 text-fluid-base">
                    <div className="flex min-w-0 items-center gap-x-2">
                        <NotificationIcon className={`${style.color} w-10 md:w-15 shrink-0`} size={28} />
                        <h3 className="min-w-0 truncate text-white text-fluid-nav  text-overflow: ellipsis font-medium sm:tracking-wider">{item.title}</h3>
                    </div>
                    <div className="flex justify-end md:justify-start">
                        <time className="whitespace-nowrap text-[#A5A8B5] text-xs md:text-fluid-base font-medium sm:tracking-wider" dateTime={item.created_at}>
                            {formatDate(item.created_at)}
                        </time>
                    </div>
                    <h3 className={`justify-self-end whitespace-nowrap rounded-xl h-7 w-20 flex justify-center items-center
                     sm:px-2 py-0.5 px-1 text-xs md:text-[14px] tracking-wide md:tracking-widest
                     font-medium ${style.color} ${style.background}`}>
                        {style.label}
                    </h3>
                </div>
                <hr className="border-0 border-t border-[#2D3035]" />
            </article>

        );
    });
}

export default RecentNotifications
