import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { CONTACT_EMAIL, OWNER_NAME, PREMIUM_PRICE_INR } from "@/lib/config";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy",
  description:
    "How cancellations, refunds and payment issues work for Dear 2027 Premium letters.",
  alternates: { canonical: "/refunds" },
};

export const dynamic = "force-dynamic";

const UPDATED = "26 December 2026";

export default function RefundsPage() {
  return (
    <LegalPage eyebrow="Legal" title="Refund & Cancellation Policy" updated={UPDATED}>
      <p>
        Dear 2027 is a digital service run by {OWNER_NAME}. Premium is a one-time purchase of ₹
        {PREMIUM_PRICE_INR} (launch price; regular ₹99) that unlocks extra features on your letter
        immediately after payment. Nothing is shipped to you, so there is no delivery to cancel.
      </p>

      <h2>1. Cancelling a purchase</h2>
      <ul>
        <li>
          You can stop before paying at any time by closing the Razorpay checkout window. No money
          is deducted unless you complete the payment.
        </li>
        <li>
          Once your Premium letter is sealed and created, the digital purchase is complete, so it
          cannot be cancelled like a subscription. There is no auto-renewal and you will not be
          charged again.
        </li>
      </ul>

      <h2>2. When we will refund you</h2>
      <p>We will give you a full refund if:</p>
      <ul>
        <li>Money was deducted from your account, but your Premium letter was not created.</li>
        <li>You were charged twice for the same order, or charged the wrong amount.</li>
        <li>You were charged without your authorisation.</li>
        <li>Your Premium letter cannot be created due to a fault on our side and we cannot fix it.</li>
      </ul>
      <p>
        If something went wrong, write to us first — most problems can be fixed in minutes by
        resending your link or activating your letter manually.
      </p>

      <h2>3. When we may not be able to refund</h2>
      <ul>
        <li>You changed your mind after the Premium letter was created and the features were used, unless you tell us within 24 hours and we can reasonably verify the letter was not used.</li>
        <li>You didn&rsquo;t like the envelope design after choosing it — you can preview all envelopes before paying.</li>
        <li>The letter is still locked before midnight and you expected it to open early. The reveal time is stated clearly on the site.</li>
        <li>You lost your private link. Email us from the address you used (or the payer&rsquo;s email) and we will try to recover access for you.</li>
      </ul>

      <h2>4. How to request a refund</h2>
      <p>Email us at {CONTACT_EMAIL} within 7 days of the payment, and include:</p>
      <ul>
        <li>The email address you used (or the recipient&rsquo;s email).</li>
        <li>The Razorpay payment ID or order ID, if you have it (it appears in your payment confirmation).</li>
        <li>A short description of what went wrong.</li>
      </ul>
      <p>
        We will acknowledge your request within 48 hours and verify the payment with Razorpay.
        Approved refunds are processed through Razorpay back to your original payment method. Once
        initiated, refunds usually reach you in 5–7 business days, and may take longer depending on
        your bank or UPI provider.
      </p>

      <h2>5. Chargebacks</h2>
      <p>
        If you don&rsquo;t recognise a charge from Dear 2027, please contact us before raising a
        dispute with your bank or UPI app — we can usually clear it up quickly with the payment
        details.
      </p>

      <h2>6. Contact</h2>
      <p>
        For any payment or refund question, email {OWNER_NAME} at{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </LegalPage>
  );
}
