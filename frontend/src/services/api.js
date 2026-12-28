import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "/api/v1";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000,
});

export async function analyzeResume({ resumeFile, jobDescription }) {
  if (!import.meta.env.VITE_API_BASE_URL) {
    const {compare} = await import('./local.js');
    return compare(resumeFile, jobDescription);
  }
  const formData = new FormData();
  formData.append("resume", resumeFile);
  formData.append("job_description", jobDescription);

  const response = await apiClient.post("/analyze", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
}
