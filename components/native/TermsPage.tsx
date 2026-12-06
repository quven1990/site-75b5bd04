import {Container} from '../Layout';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {Inline,MemorialCopy} from './MemorialCopy';
import {memorialContact} from '@/lib/ui-strings';
import type {NativeRouteProps} from './registry';
export default function TermsPage({config,route,content}:NativeRouteProps){return <><SiteHeader config={config} path={route.path}/><main id="main-content" className="mem-terms"><Container><header className="mem-intro"><h1>{content.h1}</h1><p><Inline text={content.heroText}/></p><p><a href="/">{memorialContact.editor}</a></p></header></Container>{content.sections.map(section=><MemorialCopy key={section.id} section={section}/>)}</main><SiteFooter config={config}/></>}
