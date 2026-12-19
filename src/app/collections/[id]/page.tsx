
import CollectionDetailsClient from "./CollectionDetailsClient";

export const instant = false;

export default async function CollectionDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <CollectionDetailsClient collectionId={id} />;
}
