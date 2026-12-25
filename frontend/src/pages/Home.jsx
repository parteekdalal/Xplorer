import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { FaSearch, FaToolbox } from 'react-icons/fa';
import { toast } from "react-toastify";

import { Header } from '../components/Header.jsx';
import ConversationsBar from "../components/ConversationsBar.jsx";

import { getToken } from "../utils/auth.js";
import { cancelXplore, handleXplore } from "../utils/home.js";

const BACKEND = import.meta.env.VITE_API;

export default function Home() {
    const token = getToken();
    const [loading, setLoading] = useState(false);
    const quotes = [
        "Good things happen when you meet someone new",
        "Every connection starts with a hello",
        "The best conversations are yet to come",
        
        "Let it be your best conversation",
        "Are you searching or waiting to be found?",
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
    const requestRef = useRef(null);

    function startXplore() {
        const request = {
            controller: new AbortController(),
            requestId: crypto.randomUUID(),
        };
        requestRef.current = request;

        void handleXplore(setLoading, navigate, request.controller.signal, request.requestId)
            .finally(() => {
                if (requestRef.current === request && !request.controller.signal.aborted) {
                    requestRef.current = null;
                }
            });
    }

    async function stopXplore() {
        const request = requestRef.current;
        if (!request) return;

        request.controller.abort();
        try {
            await cancelXplore(request.requestId);
            if (requestRef.current === request) {
                requestRef.current = null;
            }
            setLoading(false);
        } catch (err) {
            console.error("Could not cancel Xplore request", err);
            toast.error("Couldn't cancel the Xplore request.");
        }
    }
    
    if (!loadingState) {
        return (
            <div id="xplore-section">
                <button id="xplore-btn" onClick={startXplore}>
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
                <button id="xplore-btn" onClick={stopXplore}>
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

