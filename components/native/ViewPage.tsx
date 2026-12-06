import {Container} from '../Layout';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {memorialStrings} from '@/lib/ui-strings';
import type {NativeRouteProps} from './registry';
import {MemorialReader} from './MemorialTool';
import {Inline,MemorialCopy} from './MemorialCopy';
export default function ViewPage({route,content,config}:NativeRouteProps){return <><SiteHeader config={config} path={route.path}/><main id="main-content" className="mem-view"><Container><header className="mem-intro"><h1>{content.h1}</h1><p className="mem-lede"><Inline text={content.heroText}/></p></header><MemorialReader t={memorialStrings}/></Container><div className="mem-reading-notes">{content.sections.map(s=><MemorialCopy key={s.id} section={s}/>)}</div></main><SiteFooter config={config}/></>;}
