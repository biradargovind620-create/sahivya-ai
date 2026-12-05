import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MedCheck AI — Multilingual Medicine Guide",
    short_name: "MedCheck AI",
    description:
      "India's accessible medicine information app supporting all 22 scheduled Indian languages, OCR scanning, voice readout, reminders, interactions, expiry alerts, and family profiles.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f4f8f7",
    theme_color: "#0d6e6e",
    lang: "en-IN",
    categories: ["medical", "health", "education"],
  };
}
