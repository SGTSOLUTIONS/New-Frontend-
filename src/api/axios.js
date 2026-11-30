
import axios from "axios";

const api = axios.create({
    baseURL: "https://sgtsolutions.in/backend/public/api",

    headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
    },

    timeout: 30000,
});

// Attach Sanctum bearer token
api.interceptors.request.use(
    (config) => {
        const token = sessionStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Handle API responses
api.interceptors.response.use(
    (response) => response,

    (error) => {
        if (error.response?.status === 401) {
            sessionStorage.removeItem("token");
            sessionStorage.removeItem("user");

            if (window.location.pathname !== "/login") {
                window.location.href = "/login";
            }
        }

        return Promise.reject(error);
    }
);

export default api;
