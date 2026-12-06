import {Section,Points} from '../Layout';
import type {PageSection} from '@/lib/content';
export function Inline({text}:{text:string}){return <>{text.split(/(\[[^\]]+\]\((?:\/(?!\/)|https:\/\/)[^)]*\))/g).map((part,i)=>{const match=part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);return match?<a className="mem-inline-link" key={i} href={match[2]}>{match[1]}</a>:part;})}</>;}
export function MemorialCopy({section:s}:{section:PageSection}){return <Section id={s.id} title={s.title} className="mem-copy"><p><Inline text={s.body}/></p>{s.steps?.length?<Points ordered items={s.steps.map(x=>({title:x.title,text:<Inline text={x.body}/>}))}/>:null}{s.items?.length?<Points items={s.items.map(x=>({title:x.title,text:<Inline text={x.body}/>}))}/>:null}</Section>;}
