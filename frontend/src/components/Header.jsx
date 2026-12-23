import { useState, useEffect } from "react";

// icons 
import { IoMdNotifications } from "react-icons/io";
import { AiOutlineUser } from "react-icons/ai";

// local import
import { OptionsMenu, NotificationsMenu } from "./Menus";

//global variables
const me = localStorage.getItem("username");

export function Header() {
    const [openMenu, setOpenMenu] = useState(null);
    useEffect(() => {
        const handleKeyPress = (e) => {
            if (e.key === "Escape") { setOpenMenu(null);}
        };
        document.addEventListener('keydown', handleKeyPress);
        return () => { document.removeEventListener('keydown', handleKeyPress); };
    }, [openMenu]);
    const menuMethods = {
        close: () => setOpenMenu(null)
    }
    return (
        <div id="page-header">
            <a href="/"><img src="/Xplorer-1.svg" alt="Logo" className="logo"/></a>
            <div className="header-right">
                <button className="btn-mini btn-icon" onClick={() => setOpenMenu(prev => prev != "notifications" ? "notifications" : null)}>
                    <IoMdNotifications />
                    </button>
                <button className="btn-mini btn-icon" onClick={() => setOpenMenu(prev => prev != "main" ? "main" : null)}>
                    <AiOutlineUser />
                </button>
                {(openMenu === "main") && <OptionsMenu methods={menuMethods} />}
                {(openMenu === "notifications") && <NotificationsMenu methods={menuMethods} />}
            </div>
        </div>
    )
}