import { notFound } from "next/navigation";

// Any address inside a language that has no page shows the store's "Page not found".
export default function Rest() {
  notFound();
}
