const API_BASE_URL =
    "https://fintrack-backend-xcm7.onrender.com/api";

async function apiRequest(
    endpoint,
    options = {}
) {
    const token =
        localStorage.getItem("token");

    const headers = {
        ...options.headers,
    };

    if (options.body) {
        headers["Content-Type"] =
            "application/json";
    }

    if (token) {
        headers["Authorization"] =
            `Bearer ${token}`;
    }

    const response = await fetch(
        `${API_BASE_URL}${endpoint}`,
        {
            ...options,
            headers,
        }
    );

    const contentType =
        response.headers.get("content-type");

    let data;

    if (
        contentType &&
        contentType.includes("application/json")
    ) {
        data = await response.json();
    } else {
        data = await response.text();
    }

    if (!response.ok) {
        const error = new Error(
            typeof data === "string"
                ? data
                : data.message ||
                  "Request failed"
        );

        error.status =
            response.status;

        throw error;
    }

    return data;
}

export default apiRequest;