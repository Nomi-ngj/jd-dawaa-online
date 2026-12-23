import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductById } from "@/lib/queries";
import { ProductForm } from "../../../ProductForm";
import { PageTitle } from "../../../ui";
import { deleteProductAction } from "../../../actions";
import { DeleteButton } from "../../../DeleteButton";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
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
      <ProductForm p={p} />
    </>
  );
}
