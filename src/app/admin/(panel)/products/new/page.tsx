import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { ProductForm } from "../../../ProductForm";
import { PageTitle } from "../../../ui";

export const metadata = { title: "New product" };

export default async function NewProduct() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin/products" className="mb-4 inline-block text-sm font-semibold text-herb-600">← All products</Link>
      <PageTitle title="Add product" />
      <ProductForm />
    </>
  );
}
