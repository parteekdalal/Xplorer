import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

// icons 
import { IoMdNotifications } from "react-icons/io";
import { AiOutlineUser } from "react-icons/ai";
import { FaSearch } from "react-icons/fa";


// local import
import { OptionsMenu, NotificationsMenu } from "./Menus";
import Settings from "./Settings/Settings";
import { Preferences } from "./Preferences";
import { searchUsername } from "../utils/user.js";

//global variables
const me = localStorage.getItem("username");

export function Header() {
    const navigate = useNavigate();
    const [openMenu, setOpenMenu] = useState(null);
    const [usernameQuery, setUsernameQuery] = useState("");
    const [isSearching, setIsSearching] = useState(false);
    const [searchResult, setSearchResult] = useState(null);
    const exactMatch = searchResult?.status
        ? searchResult.data?.find(
            (username) => username.toLowerCase() === usernameQuery.trim().toLowerCase(),
        )
        : null;

    useEffect(() => {
        const username = usernameQuery.trim();
        if (!username) return undefined;

        const controller = new AbortController();
        const timeout = setTimeout(async () => {
            setIsSearching(true);
            const result = await searchUsername(username, controller.signal);
            if (controller.signal.aborted) return;
            setSearchResult(result);
            setIsSearching(false);
        }, 250);

        return () => {
            clearTimeout(timeout);
            controller.abort();
        };
    }, [usernameQuery]);

    const navigateToUser = (username) => {
        setUsernameQuery("");
        setSearchResult(null);
        navigate(`/p/${encodeURIComponent(username)}`);
    };

    const handleSearch = (event) => {
        event.preventDefault();
        if (!isSearching && exactMatch) navigateToUser(exactMatch);
    };

    useEffect(() => {
        const handleKeyPress = (e) => {
            if (e.key === "Escape") { setOpenMenu(null);}
        };
        document.addEventListener('keydown', handleKeyPress);
        return () => { document.removeEventListener('keydown', handleKeyPress); };
    }, [openMenu]);
    const menuMethods = {
        close: () => setOpenMenu(null),
        openSettings: () => setOpenMenu("settings"),
        openPreferences: () => setOpenMenu("preferences")

    }
    return (
        <div id="page-header">
            <a href="/"><img src="/Xplorer-1.svg" alt="Logo" className="logo"/></a>
            <form className="header-search" role="search" onSubmit={handleSearch}>
                <input
                    type="search"
                    className={usernameQuery ? "" : "hidden"}
                    aria-label="Search users by username"
                    placeholder="Search username"
                    value={usernameQuery}
                    onChange={(event) => {
                        setUsernameQuery(event.target.value);
                        setSearchResult(null);
                        setIsSearching(false);
                    }}
                />
                <button
                    className="header-search-submit"
                    type="submit"
                    aria-label="Search"
                    disabled={isSearching || !exactMatch}
                >
                    <FaSearch />
                </button>
                {(usernameQuery.trim() && (isSearching || searchResult)) && (
                    <div className="header-search-results" role="listbox" aria-label="User search results">
                        {isSearching ? (
                            <p className="header-search-message">Searching...</p>
                        ) : searchResult?.status && searchResult.data?.length ? (
                            searchResult.data.map((username) => (
                                <button
                                    className="header-search-result"
                                    key={username}
                                    type="button"
                                    role="option"
                                    onClick={() => navigateToUser(username)}
                                >
                                    {username}
                                </button>
                            ))
                        ) : (
                            <p className="header-search-message">
                                {searchResult?.message === "no result"
                                    ? "No users found."
                                    : searchResult?.message ?? "No users found."}
                            </p>
                        )}
                    </div>
                )}
            </form>
            <div className="header-right">
                <button className="btn-mini btn-icon" onClick={() => setOpenMenu(prev => prev != "notifications" ? "notifications" : null)}>
                    <IoMdNotifications />
                    </button>
                <button className="btn-mini btn-icon" onClick={() => setOpenMenu(prev => prev != "main" ? "main" : null)}>
                    <AiOutlineUser />
                </button>
                {(openMenu === "main") && <OptionsMenu methods={menuMethods} />}
                {(openMenu === "notifications") && <NotificationsMenu methods={menuMethods} />}
                {(openMenu === "settings") && <Settings methods={menuMethods} />}
                {(openMenu === "preferences") && <Preferences methods={menuMethods} />}
            </div>
        </div>
    )
}