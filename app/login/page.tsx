import { isAuthConfigured, isGoogleConfigured, isEmailConfigured } from "@/lib/auth-config";
import Link from "next/link";
import Account from "@/components/Account";
import styles from "./login.module.css";

export const dynamic = "force-dynamic";
export default function LoginPage() {
  const configured = isAuthConfigured(process.env);
  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <Link href="/" className={styles.back}>← <span>Back to DiagramGen</span></Link>
        <section className={styles.card} aria-label="Sign in to DiagramGen">
          <div className={styles.content}>
            <div className={styles.brand} aria-label="DiagramGen">
              <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><path d="M9 21 16 10 23 21" fill="none" stroke="currentColor" strokeWidth="2"/><rect x="5" y="18" width="8" height="8" rx="2" fill="var(--c-paper)" stroke="currentColor" strokeWidth="2"/><rect x="19" y="18" width="8" height="8" rx="2" fill="var(--c-paper)" stroke="currentColor" strokeWidth="2"/><rect x="12" y="5" width="8" height="8" rx="2" fill="var(--c-blue)" stroke="currentColor" strokeWidth="2"/></svg>
              <span>DiagramGen</span>
            </div>
            <div className={styles.form}>
              <p className={styles.eyebrow}>YOUR LEARNING SPACE <span>✳</span></p>
              <h1>Welcome back<span className={styles.period}>.</span></h1>
              <p className={styles.intro}>Sign in to continue exploring your ideas, one diagram at a time.</p>
              <div className={styles.account}><Account configured={configured} googleEnabled={isGoogleConfigured(process.env)} emailEnabled={isEmailConfigured(process.env)} page /></div>
              <div className={styles.divider}><span>or</span></div>
              <Link href="/" className={styles.guest}>Continue as a guest <span aria-hidden="true">↗</span></Link>
              <p className={styles.note}>Your diagrams are not saved to an account yet.</p>
            </div>
            <p className={styles.footer}>A little clarity goes a long way. <span>✳</span></p>
          </div>
          <aside className={styles.art} aria-label="About DiagramGen">
            <div className={styles.artInner}>
              <span className={styles.artBadge}>A BETTER WAY TO SEE IT</span>
              <svg className={styles.drawing} viewBox="0 0 320 230" fill="none" aria-hidden="true">
                <path d="M70 115H133 M187 115H250 M160 80V54 M160 150V177" stroke="currentColor" strokeWidth="2" strokeDasharray="5 6" opacity=".65"/>
                <circle cx="160" cy="115" r="43" stroke="currentColor" strokeWidth="2"/><circle cx="160" cy="115" r="30" stroke="currentColor" strokeWidth="1" opacity=".45"/>
                <rect x="24" y="91" width="46" height="46" rx="10" stroke="currentColor" strokeWidth="2"/><rect x="250" y="91" width="46" height="46" rx="10" stroke="currentColor" strokeWidth="2"/>
                <circle cx="160" cy="41" r="13" stroke="currentColor" strokeWidth="2"/><circle cx="160" cy="190" r="13" stroke="currentColor" strokeWidth="2"/>
                <path d="M151 115h18m-9-9v18M42 114h10M268 114h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                <path d="M41 28v18m-9-9h18M275 173v16m-8-8h16" stroke="currentColor" opacity=".7"/>
              </svg>
              <div className={styles.artCopy}><span className={styles.artIndex}>01 / MADE FOR CURIOUS MINDS</span><h2>Ideas, made<br/><em>clearer.</em></h2><p>Turn the complicated into something you can see, explore, and understand.</p></div>
              <span className={styles.artBottom}>DESCRIBE IT. GET THE DIAGRAM. <b>↗</b></span>
            </div>
          </aside>
        </section>
        <p className={styles.below}>MADE FOR THE WAY YOU LEARN <span>✳</span></p>
      </div>
    </main>
  );
}
