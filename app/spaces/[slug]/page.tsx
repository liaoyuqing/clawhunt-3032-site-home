import { getSiteHome } from "@/lib/site-data";

export const revalidate = 600;

export default async function SpaceDetailPage({ params }: { params: { slug: string } }) {
  const data = await getSiteHome();
  const space = data.space_teaser?.spaces.find((item) => item.slug === params.slug);

  return (
    <main id="main" className="shell detail">
      <p className="detail__eyebrow">
        <a href="/">返回首页</a>
      </p>
      <h1 className="detail__title">{space ? space.name : "空间详情"}</h1>
      <p className="detail__body">
        {space
          ? `${space.summary} 面积 ${space.area_sqm} m²，可容纳 ${space.capacity} 人。`
          : `未找到标识为 ${params.slug} 的空间。`}
      </p>
      <p className="detail__note">本页为空间详情占位页，接口对接后替换为 GET /api/site/spaces/:slug。</p>
    </main>
  );
}
