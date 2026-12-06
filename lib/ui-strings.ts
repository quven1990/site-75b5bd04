// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.
//
// The site's to write and extend: the starter ships it empty.

/** Every string the site's code uses, in the primary language. */
const primary = {
  // toolStart: "Start",
  // toolErrorTooLarge: "This file is over {limit}. Trim it or pick a smaller one.",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}

export const memorialStrings = {
 unnamed:'宠物纪念页',name:'宠物姓名',species:'种类',cat:'猫',dog:'狗',other:'其他',birth:'出生日期',passing:'离世日期',optional:'（选填）',story:'故事',dedication:'纪念寄语',photos:'照片',choose:'选择照片',fileHint:'可选多张 JPEG、PNG 或 WebP 照片。',invalid:'无法读取这张照片，请换一张。',replace:'替换照片',remove:'移除照片',more:'添加日期、故事和纪念寄语',processing:'正在处理照片',preview:'预览纪念页',missing:'先填写姓名或选择照片',local:'照片和文字仅在当前浏览器处理。',copies:'转发后，收件人保存的副本无法撤回。',download:'导出网页文件',downloaded:'已生成文件并请求浏览器保存。请在下载文件夹找到 HTML 文件，用浏览器打开。',downloadError:'未能生成离线文件，请重试。',save:'保存本机草稿',saved:'已保存到当前浏览器。',saveError:'保存失败，请检查浏览器存储空间或先导出离线文件。',edit:'返回编辑',noPreview:'此标签页还没有可阅读的纪念页。已下载的 HTML 文件可直接用浏览器打开。',create:'制作纪念页',loading:'正在读取本机草稿',empty:'当前浏览器没有已保存的草稿。',loadError:'无法读取本机草稿，请检查浏览器的存储权限。',open:'打开草稿',delete:'删除草稿',warning:'删除后无法恢复此草稿；已导出或转发的文件不会被删除。',confirm:'确认删除',cancel:'取消',deleted:'已删除本机草稿。',deleteError:'删除失败，草稿未移除。',skip:'跳到正文',nav:'主导航',back:'返回工具'
};

export const memorialChrome = {skip:'跳到主要内容',navigation:'主导航'};

export const memorialContact = {
  editor:'制作纪念页', email:'回复邮箱（选填）', message:'留言',
  consent:'我同意站方处理此留言及我填写的邮箱，以便处理反馈。',
  send:'发送留言', sending:'正在发送…', sent:'留言已保存。',
  unavailable:'留言未保存，服务暂不可用。请稍后重试。',
  rate:'提交过于频繁，留言未保存。请稍后重试。',
  invalid:'留言未保存。请检查邮箱和留言内容后重试。',
};
