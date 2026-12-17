import axios from "axios";

const api = axios.create({
    baseURL: "/api"
});

export function getApiErrorMessage(err, fallback) {
    if( err && err.response && err.response.data && err.response.data.message) {
        return err.response.data.message
    }

    return fallback;
}

export default api