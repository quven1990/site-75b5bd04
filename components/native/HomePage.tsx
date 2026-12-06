import {Container,Closing} from '../Layout';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {memorialStrings} from '@/lib/ui-strings';
import type {NativeRouteProps} from './registry';
import {MemorialEditor} from './MemorialTool';
import {Inline,MemorialCopy} from './MemorialCopy';
export default function HomePage({route,content,config}:NativeRouteProps){return <><SiteHeader config={config} path={route.path}/><main id="main-content"><section className="mem-home"><Container><h1>{content.h1}</h1><p className="mem-lede"><Inline text={content.heroText}/></p><div id="editor"><MemorialEditor t={memorialStrings}/></div></Container></section>{content.sections.map(s=>s.id==='start'?<Closing key={s.id} id={s.id} title={s.title} line={<Inline text={s.body}/>} action={<a href="/#editor">{content.ctas[0]?.label}</a>}/>:<MemorialCopy key={s.id} section={s}/>)}</main><SiteFooter config={config}/></>;}
