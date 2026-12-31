import { conditionGroups } from "./conditions-data"
import { SiteCopy } from "../builder-page"
export const conditionCategories = [["musculoskeletal", "Pain & Injuries"], ["emotional", "Stress & Anxiety"], ["sleep-energy", "Sleep & Energy"], ["digestive", "Digestive Health"], ["womens-health", "Women’s Health"], ["prenatal", "Pregnancy & Postpartum"], ["children", "Children’s Health"], ["neurological", "Neurological Health"], ["respiratory", "Respiratory Health"], ["urogenital", "Urinary & Reproductive Health"], ["skin", "Skin Health"], ["general-wellness", "General Wellness"]] as const
export function ConditionDirectory() {
 const topics = (id: string) => conditionGroups.find(g=>g.id===id)?.topics || []
 const sleep = topics("general-wellness").filter(t=>/fatigue|sleep/i.test(t))
 return <section className="condition-finder" id="directory"><div className="container"><h2 className="section-title">Browse by category</h2>
 <div id="conditions-list">{conditionCategories.map(([id,title])=>{
 const group=conditionGroups.find(g=>g.id===id)
 const items=id==="sleep-energy"?sleep:id==="children"?["Gentle, age-appropriate acupuncture","Needle-free acupressure"]:id==="prenatal"?[...topics(id),...topics("postpartum")]:id==="general-wellness"?topics(id).filter(x=>!sleep.includes(x)):topics(id)
 return <details className="condition-section" key={id} id={id}><summary><SiteCopy scope="conditions" id={"directory-title-"+id}>{title}</SiteCopy></summary><ul>{items.map((t,i)=><li key={i}><SiteCopy scope="conditions" id={"directory-topic-"+id+"-"+i}>{t}</SiteCopy></li>)}</ul>{group && "note" in group && group.note && <p>{group.note}</p>}</details>
 })}</div><p>For new or severe symptoms, seek appropriate medical care. For emergencies, call 911.</p></div></section>
}
