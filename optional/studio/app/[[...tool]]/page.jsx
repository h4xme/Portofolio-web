"use client";
import { NextStudio } from "next-sanity/studio";
import config from "../../../studio";
import { projectId } from "../../../config";
export default function Studio() {
  return projectId ? (
    <NextStudio config={config} />
  ) : (
    <p>Isi NEXT_PUBLIC_SANITY_PROJECT_ID di .env.local lalu restart Next.js.</p>
  );
}
