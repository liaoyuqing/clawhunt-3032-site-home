import { getSiteHome } from "@/lib/site-data";

export const revalidate = 600;

export default async function EventDetailPage({ params }: { params: { id: string } }) {
  const data = await getSiteHome();
  const event = data.featured_events?.events.find((item) => item.id === params.id);

  return (
    <main id="main" className="shell detail">
      <p className="detail__eyebrow">
        <a href="/">返回首页</a>
      </p>
      <h1 className="detail__title">{event ? event.title : "活动详情"}</h1>
      <p className="detail__body">
        {event
          ? `${event.summary} 时间：${new Date(event.starts_at).toISOString()}；地点：${event.location}。`
          : `未找到 id 为 ${params.id} 的活动，可能已下架。`}
      </p>
      <p className="detail__note">本页为活动详情占位页，接口对接后替换为 GET /api/site/events/:id。</p>
    </main>
  );
}
