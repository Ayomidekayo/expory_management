// import axios from "axios";

// const api = axios.create({
//   baseURL: import.meta.env.VITE_API_URL,
//   withCredentials: true,

//   // Do not set Content-Type globally.
//   // Axios will handle JSON and FormData requests appropriately.
// });

// api.interceptors.request.use(
//   (config) => {
//     // Preserve authentication.
//     const token = localStorage.getItem("token");

//     if (token) {
//       config.headers.set("Authorization", `Bearer ${token}`);
//     }

//     // Allow the browser to generate the multipart boundary for uploads.
//     if (
//       typeof FormData !== "undefined" &&
//       config.data instanceof FormData
//     ) {
//       config.headers.delete("Content-Type");
//     }

//     return config;
//   },
//   (error) => Promise.reject(error),
// );

// export default api;


import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_URL?.trim() ||
  "http://localhost:5000/api";

console.log("API BASE URL:", API_URL);

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.set("Authorization", `Bearer ${token}`);
    }

    if (
      typeof FormData !== "undefined" &&
      config.data instanceof FormData
    ) {
      config.headers.delete("Content-Type");
    }

    return config;
  },
  (error) => Promise.reject(error),
);

export default api;
