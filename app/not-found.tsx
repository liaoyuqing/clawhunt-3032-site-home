export default function NotFound() {
  return (
    <main id="main" className="shell detail">
      <h1 className="detail__title">页面不存在</h1>
      <p className="detail__body">链接可能已失效。</p>
      <p>
        <a className="btn btn--primary" href="/">
          回到首页
        </a>
      </p>
    </main>
  );
}
