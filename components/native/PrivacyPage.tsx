import {Container} from '../Layout';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {Inline,MemorialCopy} from './MemorialCopy';
import type {NativeRouteProps} from './registry';
export default function PrivacyPage({config,route,content}:NativeRouteProps){return <><SiteHeader config={config} path={route.path}/><main id="main-content" className="mem-policy"><Container><header className="mem-intro"><h1>{content.h1}</h1><p><Inline text={content.heroText}/></p></header></Container>{content.sections.map(section=><MemorialCopy key={section.id} section={section}/>)}</main><SiteFooter config={config}/></>}
