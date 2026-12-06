import {Container} from '../Layout';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {memorialContact} from '@/lib/ui-strings';
import {ContactForm} from './ContactForm';
import {Inline,MemorialCopy} from './MemorialCopy';
import type {NativeRouteProps} from './registry';
export default function ContactPage({config,route,content}:NativeRouteProps){return <><SiteHeader config={config} path={route.path}/><main id="main-content" className="mem-contact"><Container className="mem-contact-grid"><header className="mem-intro"><h1>{content.h1}</h1><p><Inline text={content.heroText}/></p><a href="/">{memorialContact.editor}</a></header><ContactForm t={memorialContact}/></Container>{content.sections.map(section=><MemorialCopy key={section.id} section={section}/>)}</main><SiteFooter config={config}/></>}
