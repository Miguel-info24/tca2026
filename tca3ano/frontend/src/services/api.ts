import axios from "axios";

export const api = axios.create({
  baseURL: "http://localhost:8000/api",

  withCredentials: true,
  withXSRFToken: true,

  headers: {
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
  },
});

export async function initializeCsrf(): Promise<void> {
  await axios.get("http://localhost:8000/sanctum/csrf-cookie", {
    withCredentials: true,
    withXSRFToken: true,
    headers: {
      Accept: "application/json",
    },
  });
}