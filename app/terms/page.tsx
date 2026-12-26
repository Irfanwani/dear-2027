import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { CONTACT_EMAIL, OWNER_NAME } from "@/lib/config";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The rules for using Dear 2027 — free and Premium letters, the Wall of Hopes, payments, content ownership and more.",
  alternates: { canonical: "/terms" },
};

const UPDATED = "26 December 2026";

export default function TermsPage() {
  return (
    <LegalPage eyebrow="Legal" title="Terms of Service" updated={UPDATED}>
      <p>
        Welcome to Dear 2027. These Terms of Service (the &ldquo;Terms&rdquo;) are an agreement
        between you and {OWNER_NAME}, the independent operator of Dear 2027 (the
        &ldquo;Service&rdquo;). By using the Service you agree to these Terms. If you do not agree,
        please do not use the Service.
      </p>

      <h2>1. What Dear 2027 is</h2>
      <p>
        Dear 2027 lets you write a letter to your future self or someone else, seal it, and lock it
        until midnight IST at the start of the target year. You can share a private link, optionally
        email recipients, add a short public wish to the Wall of Hopes, and buy a Premium letter
        with extra envelope designs and higher limits.
      </p>

      <h2>2. Accounts and eligibility</h2>
      <p>
        You can use Dear 2027 without an account. You must be at least 13 years old to use the
        Service, and at least 18 (or have permission from a parent or guardian) to make a payment.
        You are responsible for what you write, seal, publish and share.
      </p>

      <h2>3. Your letter is private; the wall is public</h2>
      <p>
        Letters are private and are not displayed to the public. Before the reveal time, the letter
        page only shows the envelope, the sender and recipient names, and a countdown. After the
        reveal time, anyone who opens your private link can read the letter — so keep your private
        link safe and share it only with the intended recipient.
      </p>
      <p>
        Wishes you post to the Wall of Hopes are public. Do not post anything you would not want
        strangers to read.
      </p>

      <h2>4. Free and Premium</h2>
      <p>
        The free version includes the Midnight envelope, up to 600 characters, one optional email
        address, and an optional wish on the Wall of Hopes. Premium is a one-time purchase currently
        offered at a launch price of ₹49 (regular price ₹99), which unlocks four Premium envelopes
        (Golden, Rosé, Emerald, Aurora), up to 2,500 characters, and up to five email recipients.
        Prices are in Indian Rupees and include applicable taxes unless stated otherwise. We may
        change prices for future purchases, but the price you pay at checkout is the price that
        applies to that purchase.
      </p>
      <p>
        Premium features are activated on your letter after your payment is verified. Payments are
        processed by Razorpay; we do not receive or store your card, UPI or bank credentials.
      </p>

      <h2>5. Payments and refunds</h2>
      <p>
        Payments are handled securely by Razorpay and are subject to Razorpay&rsquo;s terms. If a
        payment is deducted but your Premium letter is not created, or you are charged twice,
        contact us and we will fix it or refund you. Our{" "}
        <a href="/refunds">Refund &amp; Cancellation Policy</a> explains how refund requests work.
      </p>

      <h2>6. Content you write</h2>
      <p>
        Your letter and wishes belong to you. By using the Service, you give us permission to
        store, process and display your content only as needed to run the Service: keeping your
        letter locked until midnight, sending it to the recipients you choose, showing your wish on
        the Wall of Hopes, and backing up or debugging the Service. We do not claim ownership of
        your letter, and we do not use it for advertising.
      </p>

      <h2>7. Acceptable use</h2>
      <p>You agree not to use Dear 2027 to:</p>
      <ul>
        <li>Write or share content that is unlawful, threatening, harassing, hateful, sexually exploitative of minors, or infringes someone else&rsquo;s rights.</li>
        <li>Impersonate another person in a misleading way, or send letters designed to frighten, stalk or abuse anyone.</li>
        <li>Post public wishes containing spam, links, promotions, personal contact details of others, or abusive language.</li>
        <li>Upload malware, attempt to hack or overload the Service, scrape it, or bypass its locks, limits or rate limits.</li>
        <li>Break any applicable law or encourage others to do so.</li>
      </ul>
      <p>
        We may remove wishes or restrict access to the Service if we reasonably believe content or
        behaviour breaks these Terms. Public wishes may also be filtered automatically for links and
        abusive words.
      </p>

      <h2>8. Midnight timing</h2>
      <p>
        Letters are designed to unlock at 12:00 AM Indian Standard Time on January 1 of the target
        year. The unlock time is fixed and letters remain readable after midnight. We work hard to
        make the reveal smooth for everyone, but the Service is provided on an &ldquo;as is&rdquo;
        and &ldquo;as available&rdquo; basis, and we cannot guarantee uninterrupted access at the
        exact moment of midnight — for example, due to traffic surges or outages outside our
        control. If the site is briefly unavailable, your letter is not lost: it will be waiting for
        you as soon as the Service is back.
      </p>

      <h2>9. Third-party services</h2>
      <p>
        The Service relies on third parties such as Razorpay (payments), Resend (email delivery),
        Vercel (hosting), and Turso (database). Their services are governed by their own terms, and
        we are not responsible for their acts or omissions.
      </p>

      <h2>10. Disclaimers and limitation of liability</h2>
      <p>
        The Service is a small, independently run project. To the maximum extent permitted by law,
        we disclaim all implied warranties, and our total liability for any claim arising out of the
        Service will not exceed the amount you paid us for the Service (or ₹100 if you used the
        free version). We are not liable for indirect or consequential losses, such as lost
        profits or lost opportunities. Nothing in these Terms limits rights you have that cannot be
        limited under applicable consumer law in India.
      </p>

      <h2>11. Termination</h2>
      <p>
        You can stop using the Service at any time. You can ask us to delete your letter, wish or
        data by emailing us. We may suspend or stop the Service, or remove content that breaks
        these Terms.
      </p>

      <h2>12. Governing law</h2>
      <p>
        These Terms are governed by the laws of India. Subject to mandatory consumer protections,
        the courts of India will have exclusive jurisdiction over any dispute.
      </p>

      <h2>13. Changes</h2>
      <p>
        We may update these Terms from time to time. The &ldquo;Last updated&rdquo; date above shows
        when they last changed. If you keep using the Service after a change, you accept the
        updated Terms.
      </p>

      <h2>14. Contact</h2>
      <p>
        Dear 2027 is operated by {OWNER_NAME}. Questions about these Terms? Email{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </LegalPage>
  );
}
