import Link from "next/link";
import Image from "next/image";
import WorkspaceIcon from "../dashboard/_components/WorkspaceIcon";

export default function RegisterPage() {
  return (
    <main dir="rtl" className="registration-choice min-h-screen px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-center">
        <header className="registration-choice-heading mb-9 text-center">
          <Image src="/mentorlink-logo.png" alt="MentorLink" width={130} height={90} priority className="mx-auto mb-4 h-20 w-auto object-contain"/>
          <h1 className="mb-3 text-4xl font-extrabold tracking-tight text-slate-900 md:text-5xl">הצטרפו לקהילת <span className="registration-brand-text" dir="ltr">MentorLink</span></h1>
          <p className="text-base leading-7 text-slate-600 md:text-lg">בחרו כיצד תרצו להצטרף לקהילה שלנו.</p>
        </header>
        <div className="grid w-full max-w-4xl gap-5 md:grid-cols-2">
          <Link href="/register/mentor" className="registration-role-card" data-registration-role="mentor">
            <span className="registration-role-icon"><WorkspaceIcon name="book" size={32}/></span>
            <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">אני רוצה להיות חונך</h2>
            <p className="mt-3 text-base leading-7 text-slate-600">ללמד, להשפיע, לצבור ניסיון ולהרוויח מהידע ומהיכולות שלי.</p>
            <span className="registration-role-action">מתחילים כחונכים <WorkspaceIcon name="arrow" size={19}/></span>
          </Link>
          <Link href="/register/parent" className="registration-role-card" data-registration-role="parent">
            <span className="registration-role-icon"><WorkspaceIcon name="family" size={32}/></span>
            <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">אני רוצה לחפש חונך מתאים</h2>
            <p className="mt-3 text-base leading-7 text-slate-600">למצוא חונך איכותי ומתאים לילד שלי, בקלות, בביטחון ועם יחס אישי.</p>
            <span className="registration-role-action">מחפשים חונך <WorkspaceIcon name="arrow" size={19}/></span>
          </Link>
        </div>
        <p className="mt-8 text-slate-600">כבר יש לכם חשבון? <Link href="/login" className="font-bold text-blue-700 hover:underline">התחברו כאן</Link></p>
      </div>
    </main>
  );
}
