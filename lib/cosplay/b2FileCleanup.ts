import { b2FileNameFromPublicUrl, deleteB2Files } from "@/lib/b2/delete";
import { getComparisonImages } from "@/lib/cosplay/visualComparison";
import type { CosplayVisualComparison } from "@/lib/cosplay/types";

export function cosplayUrlsToB2FileNames(urls: Array<string | null | undefined>) {
  return urls.map((url) => b2FileNameFromPublicUrl(url)).filter((name): name is string => Boolean(name));
}

export async function deleteCosplayB2Urls(urls: Array<string | null | undefined>) {
  const fileNames = cosplayUrlsToB2FileNames(urls);

  if (!fileNames.length) {
    return;
  }

  await deleteB2Files(fileNames);
}

export function collectVisualComparisonUrls(comparison: Pick<
  CosplayVisualComparison,
  "original_image_url" | "comparison_image_url" | "images" | "annotations"
>) {
  const urls = new Set<string>();

  if (comparison.original_image_url) {
    urls.add(comparison.original_image_url);
  }

  if (comparison.comparison_image_url) {
    urls.add(comparison.comparison_image_url);
  }

  for (const image of getComparisonImages(comparison as CosplayVisualComparison)) {
    if (image.url) {
      urls.add(image.url);
    }
  }

  return Array.from(urls);
}

export function collectCompetitionAttachmentUrls(
  attachments: Array<{ url: string; type: "pdf" | "link" }> | null | undefined
) {
  return (attachments ?? [])
    .filter((attachment) => attachment.type === "pdf")
    .map((attachment) => attachment.url);
}
