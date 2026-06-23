import { notFound } from "next/navigation";
import { PhotoViewer } from "@/components/gallery/PhotoViewer";
import { getAdjacentPhotos, getPhotoById } from "@/services/photoService";

type PageProps = {
  params: Promise<{ id: string }>;
};

export const revalidate = 60;

export default async function PhotoPage({ params }: PageProps) {
  const { id } = await params;
  const photo = await getPhotoById(id);

  if (!photo) {
    notFound();
  }

  const { previous, next } = await getAdjacentPhotos(photo);

  return <PhotoViewer photo={photo} previous={previous} next={next} />;
}
