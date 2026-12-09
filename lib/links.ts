/** 详情路由的 href 构造：只接受安全片段，其余一律回落到首页 "/"。 */

/** 安全片段的字符集与长度上限（见 README「详情路由链接」一节）。 */
const SAFE_SEGMENT = /^[A-Za-z0-9._~-]{1,64}$/;
const MAX_INPUT_LENGTH = 64;
/** 编码后的上限：输入 64 个多字节字符时 encodeURIComponent 会显著变长。 */
const MAX_ENCODED_LENGTH = 192;

/**
 * 把外部传入的 id / slug 规整成可安全拼进 path 的片段。
 * - 命中白名单 [A-Za-z0-9._~-]{1,64}：原样返回（避免对合法值做无意义编码）；
 * - 未命中白名单但结构安全（无 scheme、无 ..、无 \、无 //）：用 encodeURIComponent 转义，
 *   于是 "/" 变 %2F、"?" 变 %3F，不会被当成新的路径段或查询串；
 * - 空串、超长、含 "://"、含 ".."、含 ":"（如 javascript:）、含控制字符：返回 null，由调用方回落 "/"。
 */
function safeSegment(value: string): string | null {
  if (typeof value !== "string") return null;
  const raw = value.trim();
  if (!raw || raw.length > MAX_INPUT_LENGTH) return null;
  if (raw.includes("://") || raw.includes("..") || raw.includes("//") || raw.includes("\\")) return null;
  // 任何 scheme（javascript:、data:、mailto: …）都不允许出现在路径段里
  if (raw.includes(":")) return null;
  if (/[\u0000-\u001f\u007f]/.test(raw)) return null;
  if (SAFE_SEGMENT.test(raw)) return raw;
  const encoded = encodeURIComponent(raw);
  return encoded.length > MAX_ENCODED_LENGTH ? null : encoded;
}

/** 活动详情路由：/events/<id>；id 非法时回落 "/"。 */
export function eventHref(id: string): string {
  const segment = safeSegment(id);
  return segment === null ? "/" : `/events/${segment}`;
}

/** 空间详情路由：/spaces/<slug>；slug 非法时回落 "/"。 */
export function spaceHref(slug: string): string {
  const segment = safeSegment(slug);
  return segment === null ? "/" : `/spaces/${segment}`;
}
