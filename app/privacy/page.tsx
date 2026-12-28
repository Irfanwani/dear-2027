import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { CONTACT_EMAIL, OWNER_NAME } from "@/lib/config";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Dear 2027 collects, uses, stores and protects your letters, names, optional emails, visitor count and share-to-unlock pass.",
  alternates: { canonical: "/privacy" },
};

const UPDATED = "28 December 2026";

export default function PrivacyPage() {
  return (
    <LegalPage eyebrow="Legal" title="Privacy Policy" updated={UPDATED}>
      <p>
        Dear 2027 (the &ldquo;Service&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) is a small
        independent project run by {OWNER_NAME} in India. This policy explains what we collect when
        you write, seal or share a letter, add a wish to the Wall of Hopes, or visit the site — and
        how we look after it.
      </p>
      <p>
        The short version: Dear 2027 is free and we never ask for payment details. Your letter is
        private and stays locked until midnight on January 1. Only the short wish you explicitly
        choose to post appears publicly. We never sell your data.
      </p>

      <h2>1. What we collect</h2>
      <ul>
        <li>
          <strong>Letter content</strong> — your message, the envelope theme you choose, and whether
          the letter is for yourself or someone else.
        </li>
        <li>
          <strong>Names</strong> — the sender name you type, an optional recipient name, and an
          optional display name for a public wish.
        </li>
        <li>
          <strong>Email addresses (optional)</strong> — if you add an email, we use it only to send
          the sealed letter link, a confirmation, and (for letters to yourself) a one-time midnight
          reminder.
        </li>
        <li>
          <strong>Public wishes</strong> — the short wish and optional display name you choose to
          show on the Wall of Hopes.
        </li>
        <li>
          <strong>Visitor count</strong> — when you visit the site, we store a one-way salted hash
          of your IP address in a visitors table so we can show how many people have visited so far.
          We do not store your raw IP address for this, and repeat visits from the same connection
          are only counted once.
        </li>
        <li>
          <strong>Technical data</strong> — a one-way hashed version of your IP address (to stop
          spam and abuse and to enforce rate limits), basic request logs, and privacy-friendly,
          cookie-free page analytics from Vercel Analytics.
        </li>
        <li>
          <strong>No payment data</strong> — Dear 2027 does not accept payments, so we never collect
          card, UPI, bank or billing details. There are no orders or payment records.
        </li>
      </ul>

      <h2>2. How we use it</h2>
      <ul>
        <li>To store your letter safely and unlock it for reading at or after 12:00 AM IST on January 1.</li>
        <li>To deliver the emails you ask us to send (sealed link, confirmation, midnight reminder).</li>
        <li>To show the wishes you choose to publish on the Wall of Hopes.</li>
        <li>To count unique visitors and display the running total in the site header.</li>
        <li>To prevent spam, abuse and duplicate entries, and to keep the Service reliable.</li>
        <li>To respond to you when you contact us about support, privacy or a bug.</li>
      </ul>
      <p>
        We do not sell or rent your personal information, and we do not use your letter content for
        advertising. Emails we send never include your letter&rsquo;s text.
      </p>

      <h2>3. What is private and what is public</h2>
      <p>
        <strong>Letters are private.</strong> The words inside are stored on our database and are
        only sent to a browser after the reveal time has passed and the private link has been
        opened. Before midnight, the link only shows the envelope, the sender and recipient names,
        and a countdown. Anyone who has the private link can open the letter after midnight, so
        please share it only with the person it is meant for.
      </p>
      <p>
        <strong>Wall of Hopes is public.</strong> The wish you choose to add to the wall — and your
        display name if you provide one — can be seen by anyone who visits the wall. If you leave
        the display name empty, the wish appears as &ldquo;Anonymous&rdquo;. Never put private or
        sensitive information in a public wish.
      </p>

      <h2>4. Share-to-unlock is honor-based</h2>
      <p>
        The four designer envelopes, longer letters and multiple email recipients unlock when you
        share Dear 2027 with a friend. When you tap a share option and confirm, our server issues a
        signed unlock pass that is stored only in your browser&rsquo;s local storage. We do not
        record who you shared the site with, and we do not connect your unlock pass to your
        letters. The pass simply tells our server that the letter being sealed is allowed to use
        unlocked features, for example on a different connection later. It expires after 30 days.
        You can clear it at any time by clearing your browser storage for this site.
      </p>

      <h2>5. Who we share data with</h2>
      <ul>
        <li>
          <strong>Resend</strong> — to deliver emails you ask us to send.
        </li>
        <li>
          <strong>Vercel and Turso</strong> — hosting, serverless infrastructure and database for
          the Service.
        </li>
        <li>
          <strong>Authorities</strong> — only if required by applicable law, or to protect the
          safety and rights of our users or the public.
        </li>
      </ul>

      <h2>6. How long we keep it</h2>
      <p>
        Letters and wishes are kept so they can be opened and read after the reveal, and are
        deleted when they are no longer useful. We keep no payment records. Hashed IP addresses,
        visitor hashes and basic logs are kept only as long as needed for the visitor count, spam
        prevention and security.
      </p>

      <h2>7. Security</h2>
      <p>
        Letters are protected by a long, random private link, and our servers refuse to send letter
        content before the reveal time. We use HTTPS everywhere. No method of transmission or
        storage is completely secure, so please keep your private link safe and do not reuse a
        password or sensitive information inside your letter.
      </p>

      <h2>8. Your choices and rights</h2>
      <p>
        You can ask us to access, correct, or delete your letter, public wish, email address or
        other personal data. To do so, email{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> from the address you used (if any)
        and tell us what you want us to do. We aim to respond within 7 days and to act within a
        reasonable time, unless we need to keep something for a legal or abuse-prevention reason.
      </p>

      <h2>9. Children</h2>
      <p>
        The Service is not directed to children under 13, and we do not knowingly collect data from
        them. If you believe a child has used the Service, contact us and we will delete the data.
      </p>

      <h2>10. Cookies, local storage and analytics</h2>
      <p>
        We do not use advertising cookies or track you across other websites. We use Vercel
        Analytics, which measures page views anonymously without cookies or cross-site identifiers.
        We use your browser&rsquo;s local storage for one thing only: remembering your share-to-unlock
        pass so you don&rsquo;t have to share again on every visit. Our visitor counter relies on a
        salted hash of your IP address rather than a cookie.
      </p>

      <h2>11. Changes to this policy</h2>
      <p>
        We may update this policy from time to time. When we do, we will change the &ldquo;Last
        updated&rdquo; date above. If a change is significant, we will try to make that clear on the
        site.
      </p>

      <h2>12. Contact</h2>
      <p>
        Dear 2027 is operated by {OWNER_NAME}. For any privacy question or request, email{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </LegalPage>
  );
}
