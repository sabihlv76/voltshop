import { notFound } from "next/navigation";

// Any address that matches no page shows the translated 404 (../../not-found.tsx) inside the store layout.
export default function CatchAll() {
  notFound();
}
