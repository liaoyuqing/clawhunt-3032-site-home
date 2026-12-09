export const revalidate = 600;

export default function JoinPage() {
  return (
    <main id="main" className="shell detail">
      <p className="detail__eyebrow">
        <a href="/">返回首页</a>
      </p>
      <h1 className="detail__title">申请入会</h1>
      <p className="detail__body">入会申请表单由「入会申请」模块（S4-SITE-00x）提供，本页先给占位说明与联系入口。</p>
      <ul className="detail__list">
        <li>提交企业基础资料与对接需求</li>
        <li>招商顾问 2 个工作日内联系</li>
        <li>安排空间参观与会员权益说明</li>
      </ul>
    </main>
  );
}
