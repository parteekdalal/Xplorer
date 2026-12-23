import axios from "axios";
import { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import { useParams, useNavigate } from "react-router-dom";

import { Header } from "../components/Header.jsx";
import { explainError } from "../utils/utils.js";
import { isValidUsername, postAuth } from "../utils/auth.js";

const BACKEND = import.meta.env.VITE_API;

export default function Auth() {
    const { method = "signup" } = useParams();
    const [newUser, setNewUser] = useState(method === "signup");
    return (
        <main id="auth">
            <Header />
            {newUser ? (
                <h2 className="txt headline">Welcome to Xplorer</h2>
            ) : (
                <h2 className="txt headline">Good to see you again</h2>
            )
            }
            {newUser ? (
                <SignUp handleUserState={setNewUser}/>
                ) : (
                <Login  handleUserState={setNewUser}/>)
            }
        </main>
    )
}

function Login({ handleUserState }) {
    const [loginReq, setLoginReq] = useState({
        key: "", 
        password: ""
    });
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setLoginReq(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        const response = await postAuth("login", loginReq);
        setIsLoading(false);
        response && navigate("/");
        
    };

    return (
        <div className="auth-page">
            <form onSubmit={handleSubmit} className="auth-form">
                <input 
                    type="text" 
                    name="key"
                    className="input" 
                    placeholder="username" 
                    autoComplete="username"
                    value={loginReq.key}
                    onChange={handleInputChange}
                    required
                />
                <input 
                    type="password" 
                    name="password"
                    className="input" 
                    placeholder="password" 
                    autoComplete="current-password"
                    value={loginReq.password}
                    onChange={handleInputChange}
                    required
                />
                <button type="submit" className="btn btn-primary" disabled={isLoading}>
                    {isLoading ? "Loading..." : "Log in"}
                </button>
            </form>
            <button className="btn btn-tertiary" onClick={() => handleUserState(true)}>
                New user?
            </button>
        </div>
    )
}

function SignUp({ handleUserState }) {
    const [signupReq, setSignupReq] = useState({
        username: "",
        password: "",
        email: ""
    });
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);

    const [usernameStatus, setUsernameStatus] = useState({
        available: null,
        checking: false,
        error: null
    });

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setSignupReq(prev => ({
            ...prev,
            [name]: name === "username" ? value.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase()
            : value
        }));
    };

    const abortRef = useRef(null);

    useEffect(() => {
        const username = signupReq.username;

        if (!username || username.length < 3) {
            setUsernameStatus({ available: null, checking: false, error: null });
            return;
        }
        if (!isValidUsername(username)) {
            setUsernameStatus({
                available: null,
                checking: false,
                error: "Username must start with a letter and contain only letters, numbers, or underscores."
            });
            return;
        }
        setUsernameStatus({ available: null, checking: true, error: null });

        const timer = setTimeout(async () => {
            abortRef.current?.abort();
            abortRef.current = new AbortController();

            try {
                const response = await axios.get(
                    `http://${BACKEND}/auth/check_username/${encodeURIComponent(username)}`,
                    { signal: abortRef.current.signal }
                );
                const availability = response.data?.availability;
                if (availability === -1) {
                    throw new Error("server error")
                }
                setUsernameStatus({
                    available: Boolean(availability),
                    checking: false,
                    error: null
                });
            } catch (err) {
                if (axios.isCancel(err)) return;
                setUsernameStatus({
                    available: null,
                    checking: false,
                    error: "Couldn't check username."
                });
                console.warn(`error checking for username ${username}:`, err);
            }
        }, 400);

        return () => {
            clearTimeout(timer);
            abortRef.current?.abort();
        };
    }, [signupReq.username]);

    const usernameMessage = usernameStatus.checking
        ? (<p>Checking availability...</p>)
        : usernameStatus.error
            ? (<p className="txt-warn">{usernameStatus.error}</p>)
            : usernameStatus.available === true
                ? (<p className="txt-success">{signupReq.username} is available.</p>)
                : usernameStatus.available === false
                    ? (<p className="txt-error">{signupReq.username} is not available.</p>)
                    : null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        const response = await postAuth("signup", signupReq);
        setIsLoading(false);
        response && navigate("/");
    };
    return (
        <div className="auth-page">
            <form className="auth-form" onSubmit={handleSubmit}>
                {usernameMessage}
                <input 
                    type="text" 
                    name="username"
                    className="input" 
                    placeholder="username" 
                    autoComplete="username"
                    value={signupReq.username}
                    onChange={handleInputChange}
                    minLength="3"
                    maxLength="50"
                    required
                />
                <input 
                    type="password" 
                    name="password"
                    className="input" 
                    placeholder="password" 
                    autoComplete="current-password"
                    value={signupReq.password}
                    onChange={handleInputChange}
                    minLength="8"
                    required
                />
                <input 
                    type="email" 
                    name="email"
                    className="input" 
                    placeholder="email"
                    value={signupReq.email}
                    onChange={handleInputChange}
                    required
                />
                <button
                    className="btn btn-primary"
                    type="submit"
                    disabled={usernameStatus.available !== true || signupReq.username.trim().length < 3}>
                    Next
                </button>
            </form>
            <button className="btn btn-tertiary" onClick={() => handleUserState(false)}>
                Existing user?
            </button>
        </div>
    )
}