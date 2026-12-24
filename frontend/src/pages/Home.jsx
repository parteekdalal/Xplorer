import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { FaSearch, FaToolbox } from 'react-icons/fa';

import { Header } from '../components/Header.jsx';
import ConversationsBar from "../components/ConversationsBar.jsx";

import { getToken } from "../utils/auth.js";
import { handleXplore } from "../utils/home.js";

const BACKEND = import.meta.env.VITE_API;

export default function Home() {
    const token = getToken();
    const [loading, setLoading] = useState(false);
    const quotes = [
        "Good things happen when you meet someone new",
        "Every connection starts with a hello",
        "The best conversations are yet to come",

        "Are you searching or waiting to be found?...",
        "Your brain needs to be figured out by someone",
        "Your smile may make a stranger's day",
        "Someone in the crowd could be the one you need to know",
        
    ];
    const [quote] = useState(() => quotes[Math.floor(Math.random() * quotes.length)]);

    if (token) {
        return (
            <main id="home-page">
                <Header />
                <h2 className="txt headline">{quote}</h2>
                <Xplore loadingState={loading} setLoading={setLoading} />
                <ConversationsBar />                
            </main>
        )
    } else { 
        return (
            <main id="home-page">
                <Header />
                <h2 className="txt headline">Find people like you...</h2>
                <Welcome />
            </main>
        )
    }
}

function Welcome() {
    const navigate = useNavigate();
    return (
        <div id="welcome" className="home-section main-section">
            <button className="btn btn-primary" onClick={() => { navigate("/auth/login"); }}>
                Log in
            </button>
            <button className="btn btn-tertiary" onClick={() => { navigate("/auth/signup"); }}>
                I'm new
            </button>
            {/* TODO - add a guest login button */}
        </div>
    )
}

function Xplore({ loadingState, setLoading }) {
    const navigate = useNavigate();
    
    if (!loadingState) {
        return (
            <div id="xplore-section">
                <button id="xplore-btn" onClick={() => { handleXplore(setLoading, navigate); }}>
                    Xplore
                </button>
                <button id="outer-space-btn">
                    Outer Space
                </button>
            </div>
        );
    } else {
        return (
            <div id="xplore-section">
                <XploreTimer />
                <button id="xplore-btn" onClick={() => { handleXplore(setLoading, navigate); }}>
                    Cancel
                </button>
            </div>
        );
    }
}

function XploreTimer() {
    
    const [elapsedSeconds, setElapsedSeconds] = useState(0);

    useEffect(() => {
        const startedAt = Date.now();
        const interval = setInterval(() => {
            setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000));
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    const minutes = String(Math.floor(elapsedSeconds / 60)).padStart(2, "0");
    const seconds = String(elapsedSeconds % 60).padStart(2, "0");

    return (
        <div className="timer">
            <p className="elapsed-time">{minutes}:{seconds}</p>
            <p>Looking for someone...</p>      
        </div>
    );
}

