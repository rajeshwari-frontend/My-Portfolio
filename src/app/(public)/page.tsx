import { metadataFor } from "@/lib/seo";
import Portfolio from "@/components/portfolio/Portfolio";
import { getProfile, publicData } from "@/lib/services/views";
export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const profile = await getProfile();
  return metadataFor(
    profile?.seoTitle ?? "Portfolio",
    profile?.seoDescription ?? "",
    "/",
    profile?.image,
  );
}
export default async function Page() {
  const data = await publicData();
  return data.profile.length ? (
    <Portfolio data={data} />
  ) : (
    <div className="panel mx-auto my-20 max-w-md">Portfolio coming soon.</div>
  );
}
