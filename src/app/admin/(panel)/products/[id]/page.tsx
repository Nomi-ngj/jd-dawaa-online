import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductById } from "@/lib/queries";
import { ProductForm } from "../../../ProductForm";
import { PageTitle } from "../../../ui";
import { deleteProductAction } from "../../../actions";
import { DeleteButton } from "../../../DeleteButton";

export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ price?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const p = await getProductById(Number(id));
  if (!p) notFound();
  return (
    <>
      <Link href="/admin/products" className="mb-4 inline-block text-sm font-semibold text-herb-600">← All products</Link>
      <PageTitle
        title={`Edit: ${p.name}`}
        action={
          <form action={deleteProductAction}>
            <input type="hidden" name="id" value={p.id} />
            <DeleteButton name={p.name} />
          </form>
        }
      />
      {(await searchParams).price === "missing" ? <p role="status" className="mb-6 rounded-xl bg-gold-100 p-4 text-sm text-gold-700">Enter the price, untick “Coming soon” and save. Then customers can order it.</p> : null}
      <ProductForm p={p} />
    </>
  );
}
