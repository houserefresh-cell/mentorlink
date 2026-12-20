import Image from "next/image";
import Link from "next/link";
import WorkspaceIcon from "../dashboard/_components/WorkspaceIcon";

export default function RegistrationIntro({role}:{role:"parent"|"mentor"}) {
  const parent=role==="parent";
  return <section className="registration-intro" data-registration-role={role} aria-label={parent?"הצטרפות כהורה":"הצטרפות כחונך"}>
    <Image src="/mentorlink-logo.png" alt="MentorLink" width={130} height={90} className="registration-intro-logo"/>
    <h2 className="mt-6 text-2xl font-extrabold leading-tight sm:text-3xl">{parent?"מתחילים מחיבור שמתאים לילדים שלכם":"הידע והכישרון שלכם יכולים לפתוח לילד עולם חדש"}</h2>
    <p className="mt-3 text-base leading-7">{parent?"פותחים חשבון, מוסיפים את הילדים ומגלים חונכים ופעילויות מהקהילה.":"פותחים חשבון, בונים פרופיל בקצב שלכם ומתחילים ליצור חיבורים משמעותיים בקהילה."}</p>
    <ol className="registration-steps" aria-label="שלבי ההצטרפות">
      <li aria-current="step"><span>1</span><strong>פרטי חשבון</strong></li>
      <li><span>2</span><strong>השלמת פרופיל</strong></li>
      <li><span>3</span><strong>יוצאים לדרך</strong></li>
    </ol>
    <Link href="#registration-help" className="registration-intro-help"><WorkspaceIcon name="inbox" size={18}/>צריכים עזרה בהרשמה? <span aria-hidden="true">↓</span></Link>
  </section>;
}
