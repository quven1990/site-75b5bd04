import {Container} from '../Layout';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {memorialStrings} from '@/lib/ui-strings';
import type {NativeRouteProps} from './registry';
import {MemorialDrafts} from './MemorialTool';
import {Inline,MemorialCopy} from './MemorialCopy';
export default function ManagePage({route,content,config}:NativeRouteProps){return <><SiteHeader config={config} path={route.path}/><main id="main-content"><section className="mem-archive"><Container><header className="mem-intro"><h1>{content.h1}</h1><p className="mem-lede"><Inline text={content.heroText}/></p></header><MemorialDrafts t={memorialStrings}/></Container></section>{content.sections.map(s=><MemorialCopy key={s.id} section={s}/>)}</main><SiteFooter config={config}/></>;}
