import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { CONTACT_EMAIL, OWNER_NAME } from "@/lib/config";

export const metadata: Metadata = {
  title: "No Payments & Refunds",
  description:
    "Dear 2027 is completely free — there are no payments, subscriptions or charges, so there is nothing to cancel or refund.",
  alternates: { canonical: "/refunds" },
};

export const dynamic = "force-dynamic";

const UPDATED = "28 December 2026";

export default function RefundsPage() {
  return (
    <LegalPage eyebrow="Legal" title="No Payments & Refunds" updated={UPDATED}>
      <p>
        Dear 2027 is a free service run by {OWNER_NAME}. There is no checkout, no subscription and
        no charge of any kind — including for the designer envelopes and higher limits, which unlock
        when you share the site with a friend. We do not collect card, UPI, bank or billing details.
      </p>

      <h2>1. Nothing to pay, nothing to cancel</h2>
      <ul>
        <li>Every feature of Dear 2027 is free. We never ask for money anywhere on the site.</li>
        <li>There is no automatic renewal, no saved payment method and no account to cancel.</li>
        <li>
          Because no payment is ever taken, there is nothing to refund, reverse or dispute — this
          page exists only to make that clear.
        </li>
      </ul>

      <h2>2. If you think you were charged</h2>
      <p>
        If you spot a charge that mentions Dear 2027, it did not come from us — we have no payment
        system. Please email{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with the date, amount and a
        screenshot (without sharing your full card number), and we will help you track down where it
        came from. You may also want to contact your bank or UPI provider directly.
      </p>

      <h2>3. If something on the site didn&rsquo;t work</h2>
      <p>
        If a letter failed to seal, an email didn&rsquo;t arrive, or a share didn&rsquo;t unlock the
        envelopes, write to us with the email or name you used (or roughly when it happened) and
        we&rsquo;ll fix it for free. Most issues can be sorted in minutes — for example by resending
        your private link or unlocking your device again.
      </p>

      <h2>4. Contact</h2>
      <p>
        Questions about payments (or the lack of them)? Email {OWNER_NAME} at{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </LegalPage>
  );
}
