"use client";
import {usePathname} from "next/navigation";
import type {SiteConfig} from '@/lib/site-config';
import {Container} from '@/components/Layout';
import {memorialChrome} from '@/lib/ui-strings';

export function SiteHeader({config, path, currentPath}: {config:SiteConfig;path?:string;currentPath?:string}) {
 const active = usePathname() ?? currentPath ?? path ?? "/";
 const links = [...config.nav, ...(config.navGroups ?? []).flatMap(group => group.items)];
 return <><a className="skip-link" href="#main-content">{memorialChrome.skip}</a><header className="site-header"><Container><div className="chrome-bar"><a className="site-brand" href="/">{config.brandLogo && <img src={config.brandLogo} width={32} height={32} alt=""/>}{config.brandName}</a><nav aria-label={memorialChrome.navigation}>{links.map(link=><a key={link.href} href={link.href} aria-current={active.replace(/\/$/,'')===link.href.replace(/\/$/,'')?'page':undefined}>{link.label}</a>)}</nav></div></Container></header></>;
}
export function SiteFooter({config}: {config:SiteConfig}) {
 return <footer className="site-footer"><Container><div className="footer-grid"><strong>{config.brandName}</strong>{config.footerGroups?.map(group=><section key={group.title}><h2>{group.title}</h2><ul>{group.links.map(link=><li key={link.href}><a href={link.href}>{link.label}</a></li>)}</ul></section>)}</div><p>{config.footerNote}</p><small>© 2026 {config.brandName}</small></Container></footer>;
}
