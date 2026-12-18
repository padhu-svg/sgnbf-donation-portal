"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, ChevronRight, Copy, Landmark, LockKeyhole, Smartphone } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { useLanguage } from "@/components/language-provider";

const apiBase = process.env.NEXT_PUBLIC_API_URL ?? (
  process.env.NODE_ENV === "production"
    ? "https://sgnbf-donation-portal.onrender.com"
    : "http://127.0.0.1:8000"
);
const categories = [
  ["Regular", "ನಿಯಮಿತ", "₹365", "A yearly contribution", "ವಾರ್ಷಿಕ ಕೊಡುಗೆ"],
  ["Supporter", "ಬೆಂಬಲಿಗ", "₹5,000", "Support the foundation", "ನಿಧಿಗೆ ಬೆಂಬಲ ನೀಡಿ"],
  ["Honourable", "ಗೌರವಾನ್ವಿತ", "₹10,000", "Recognised supporter", "ಗೌರವಾನ್ವಿತ ಬೆಂಬಲಿಗ"],
  ["Donor", "ದಾನಿ", "₹1,00,000", "Major corpus donor", "ಮೂಲಧನದ ಪ್ರಮುಖ ದಾನಿ"],
  ["Million Donor", "ಮಿಲಿಯನ್ ದಾನಿ", "₹10,00,000", "Significant patron", "ವಿಶೇಷ ಪೋಷಕ"],
  ["Centurion Donor", "ಕೋಟಿ ದಾನಿ", "₹1,00,00,000", "Legacy foundation donor", "ಶಾಶ್ವತ ನಿಧಿಯ ಮಹಾದಾನಿ"],
] as const;

type DonorDetails = {
  full_name: string;
  guardian_name: string;
  mobile: string;
  pin_code: string;
  city: string;
  address: string;
};

type DonationReferences = {
  fundId: string;
  categoryId: string;
};

export default function DonatePage() {
  const { language } = useLanguage();
  const kn = language === "kn";
  const t = kn ? {
    steps: ["ನಿಧಿ", "ವಿವರಗಳು", "ಮೊತ್ತ", "ಘೋಷಣೆ", "ಪಾವತಿ"],
    selectFund: "ದೇಣಿಗೆ ನಿಧಿ ಆಯ್ಕೆಮಾಡಿ",
    corpusDescription: "ಶಾಶ್ವತ ದತ್ತಿ ಮೂಲನಿಧಿಗೆ ನೀಡುವ ಕೊಡುಗೆ.",
    donorDetails: "ದಾನಿಗಳ ವಿವರಗಳು",
    fullName: "ಪೂರ್ಣ ಹೆಸರು *",
    namePlaceholder: "ಅಧಿಕೃತ ದಾಖಲೆಗಳಲ್ಲಿರುವಂತೆ",
    guardian: "ತಂದೆ / ಪತಿಯ ಹೆಸರು",
    mobile: "ವಾಟ್ಸಾಪ್ / ಮೊಬೈಲ್ ಸಂಖ್ಯೆ *",
    mobilePlaceholder: "10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ",
    pin: "ಪಿನ್ ಕೋಡ್",
    city: "ನಗರ",
    address: "ವಿಳಾಸ",
    optional: "ಐಚ್ಛಿಕ",
    continueAmount: "ಮೊತ್ತಕ್ಕೆ ಮುಂದುವರಿಯಿರಿ",
    chooseAmount: "ದೇಣಿಗೆ ಮೊತ್ತ ಆಯ್ಕೆಮಾಡಿ",
    customAmount: "ಅಥವಾ ನಿಮ್ಮ ಮೊತ್ತ ನಮೂದಿಸಿ (₹)",
    reviewDeclaration: "ಘೋಷಣೆಯನ್ನು ಪರಿಶೀಲಿಸಿ",
    declaration: "ದೇಣಿಗೆ ಘೋಷಣೆ",
    declarationText: "“ನಾನು ಸಾಲಿಗ್ರಾಮ-ಬೆಂಗಳೂರುದ ಶ್ರೀ ಗುರು ನರಸಿಂಹ ಬಿಲಿಯನ್ ಫೌಂಡೇಶನ್ ಟ್ರಸ್ಟ್‌ನ ಮೂಲನಿಧಿಗೆ ನಿಬಂಧನೆಯಿಲ್ಲದೆ ಮತ್ತು ಸ್ವಯಂಪ್ರೇರಣೆಯಿಂದ ದೇಣಿಗೆ / ಕೊಡುಗೆ ನೀಡುತ್ತೇನೆ.”",
    dayEarnings: "ವರ್ಷದ ಕನಿಷ್ಠ ಒಂದು ದಿನದ ಆದಾಯವನ್ನು ದೇಣಿಗೆಯಾಗಿ ನೀಡಲು ವಿನಂತಿ.",
    accept: "ನಾನು ಘೋಷಣೆಯನ್ನು ಅಂಗೀಕರಿಸಿ",
    contribution: "ಸ್ವಯಂಪ್ರೇರಿತ ಕೊಡುಗೆಯನ್ನು ದೃಢೀಕರಿಸುತ್ತೇನೆ.",
    continuePayment: "ಪಾವತಿಗೆ ಮುಂದುವರಿಯಿರಿ",
    creating: "ದೇಣಿಗೆ ದಾಖಲಿಸಲಾಗುತ್ತಿದೆ...",
    bankTransfer: "ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆ ವ್ಯವಸ್ಥೆ ಮಾಡಿ",
    payUpi: "UPI ಮೂಲಕ ಪಾವತಿಸಿ",
    donationRef: "ನಿಮ್ಮ ದೇಣಿಗೆ ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ",
    copyId: "ಐಡಿ ನಕಲಿಸಿ",
    qrInstructions: "ಟ್ರಸ್ಟ್‌ನ ಸ್ಥಿರ QR ಅನ್ನು ಯಾವುದೇ UPI ಆ್ಯಪ್ ಬಳಸಿ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ. ₹AMOUNT ಅನ್ನು ನೀವೇ ನಮೂದಿಸಿ. ಸಾಧ್ಯವಾದರೆ ಪಾವತಿ ಟಿಪ್ಪಣಿಯಲ್ಲಿ DONATION_ID ಉಲ್ಲೇಖ ಸೇರಿಸಿ.",
    bankInstructions: "ಟ್ರಸ್ಟ್‌ನ ಕರಪತ್ರದಲ್ಲಿ QR ಪಾವತಿಗೆ ₹1,00,000 ವರೆಗೆ ಎಂದು ಸೂಚಿಸಲಾಗಿದೆ. ಈ ಮೊತ್ತಕ್ಕೆ ಪರಿಶೀಲಿತ ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆ ವಿವರಗಳಿಗಾಗಿ ಖಜಾಂಚಿಯನ್ನು 94485 48165 ಸಂಪರ್ಕಿಸಿ. ಸಾಧ್ಯವಾದರೆ ವರ್ಗಾವಣೆ ಟಿಪ್ಪಣಿಯಲ್ಲಿ ದೇಣಿಗೆ ಉಲ್ಲೇಖ DONATION_ID ಸೇರಿಸಿ.",
    verifyPayee: "ಪಾವತಿಸುವ ಮೊದಲು ಸ್ವೀಕರಿಸುವವರನ್ನು ಪರಿಶೀಲಿಸಿ",
    confirmedPayee: "ಸ್ವೀಕರಿಸುವವರು: ಶ್ರೀ ಗುರು ನರಸಿಂಹ ಬಿಲಿಯನ್ ಫೌಂಡೇಶನ್ ಟ್ರಸ್ಟ್",
    confirmBank: "ಟ್ರಸ್ಟ್‌ನಿಂದ ನೇರವಾಗಿ ಬ್ಯಾಂಕ್ ವಿವರಗಳನ್ನು ದೃಢಪಡಿಸುವವರೆಗೆ ವರ್ಗಾವಣೆ ಮಾಡಬೇಡಿ.",
    staticQr: "ಇದು ಸ್ಥಿರ QR ಆಗಿದೆ. ಇದು ವೆಬ್‌ಸೈಟ್‌ಗೆ ಪಾವತಿ ಮಾಹಿತಿ ಕಳುಹಿಸುವುದಿಲ್ಲ. ಟ್ರಸ್ಟ್ ಬ್ಯಾಂಕ್ ಜಮೆಯನ್ನು ಪರಿಶೀಲಿಸುವವರೆಗೆ ನಿಮ್ಮ ದೇಣಿಗೆ ಬಾಕಿಯಲ್ಲಿರುತ್ತದೆ.",
    bankTransferRequired: "ವರ್ಗಾವಣೆ ವಿವರಗಳು ಅಗತ್ಯವಿದೆ",
    contactTreasurer: "ವರ್ಗಾವಣೆಗೂ ಮೊದಲು ಸ್ವೀಕರಿಸುವ ಖಾತೆ ವಿವರಗಳನ್ನು ಖಜಾಂಚಿಯೊಂದಿಗೆ ದೃಢಪಡಿಸಿ.",
    utrLabel: "UTR / ಬ್ಯಾಂಕ್ ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ",
    utrPlaceholder: "ನಿಮ್ಮ UPI ಆ್ಯಪ್‌ನಲ್ಲಿ ಕಾಣುವ UTR ನಮೂದಿಸಿ",
    submitUtr: "ಪರಿಶೀಲನೆಗಾಗಿ UTR ಸಲ್ಲಿಸಿ",
    submitting: "ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...",
    paymentSubmitted: "ಪಾವತಿ ಉಲ್ಲೇಖ ಸಲ್ಲಿಸಲಾಗಿದೆ",
    pendingMessage: "ನಿಮ್ಮ ದೇಣಿಗೆ ವಿವರಗಳು ಬ್ಯಾಂಕ್ ಪರಿಶೀಲನೆಗಾಗಿ ಕಾಯುತ್ತಿವೆ. ಟ್ರಸ್ಟ್ ಜಮೆಯನ್ನು ದೃಢಪಡಿಸಿದ ನಂತರ ನಿಮಗೆ SMS ಬರುತ್ತದೆ.",
    pendingStatus: "ಪರಿಶೀಲನೆ ಬಾಕಿ",
    enterUtr: "ನಿಮ್ಮ UPI ಪಾವತಿಯ UTR / ಉಲ್ಲೇಖ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.",
    donationError: "ದೇಣಿಗೆ ವಿವರಗಳನ್ನು ಸಿದ್ಧಪಡಿಸಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    paymentError: "ಪಾವತಿ ಉಲ್ಲೇಖ ಸಲ್ಲಿಸಲಾಗಲಿಲ್ಲ.",
    copyError: "ಉಲ್ಲೇಖ ಸಂಖ್ಯೆಯನ್ನು ಕೈಯಾರೆ ಆಯ್ಕೆಮಾಡಿ ನಕಲಿಸಿ.",
    fullNameRequired: "ದಯವಿಟ್ಟು ಪೂರ್ಣ ಹೆಸರು ನಮೂದಿಸಿ.",
    invalidMobile: "ಮಾನ್ಯವಾದ 10 ಅಂಕಿಯ ಭಾರತೀಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.",
    invalidPin: "ಪಿನ್ ಕೋಡ್ ನಿಖರವಾಗಿ 6 ಅಂಕಿಗಳಿರಬೇಕು.",
    mobilePaymentTip: "ಈ ಫೋನ್‌ನಲ್ಲೇ ಪಾವತಿಸುತ್ತಿದ್ದೀರಾ? QR ಸ್ಕ್ಯಾನ್ ಮಾಡುವ ಬದಲು “UPI ಆ್ಯಪ್ ತೆರೆಯಿರಿ” ಆಯ್ಕೆಮಾಡಿ. ಪಾವತಿದಾರರನ್ನು ಪರಿಶೀಲಿಸಿ, ₹AMOUNT ನಮೂದಿಸಿ, ಪಾವತಿ ಪೂರ್ಣಗೊಳಿಸಿ, ನಂತರ UTR ಸಲ್ಲಿಸಲು ಈ ಪುಟಕ್ಕೆ ಮರಳಿ.",
    errors: {
      "Amount is below the selected category minimum": "ಆಯ್ಕೆ ಮಾಡಿದ ವರ್ಗದ ಕನಿಷ್ಠ ಮೊತ್ತಕ್ಕಿಂತ ಕಡಿಮೆ ಇದೆ.",
      "Enter a valid 10-digit Indian mobile number": "ಮಾನ್ಯವಾದ 10 ಅಂಕಿಯ ಭಾರತೀಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.",
      "PIN code must contain exactly 6 digits": "ಪಿನ್ ಕೋಡ್ ನಿಖರವಾಗಿ 6 ಅಂಕಿಗಳಿರಬೇಕು.",
      "Full name is required": "ಪೂರ್ಣ ಹೆಸರು ಕಡ್ಡಾಯ.",
    },
  } : {
    steps: ["Fund", "Details", "Amount", "Declaration", "Payment"],
    selectFund: "Select donation fund",
    corpusDescription: "Contributions towards the permanent charitable corpus.",
    donorDetails: "Donor details",
    fullName: "Full name *",
    namePlaceholder: "As per official records",
    guardian: "Father's / Husband's name",
    mobile: "WhatsApp / Mobile number *",
    mobilePlaceholder: "10-digit mobile number",
    pin: "PIN code",
    city: "City",
    address: "Address",
    optional: "Optional",
    continueAmount: "Continue to amount",
    chooseAmount: "Choose contribution amount",
    customAmount: "Or enter a custom amount (₹)",
    reviewDeclaration: "Review declaration",
    declaration: "Donation declaration",
    declarationText: "“I unconditionally and voluntarily donate / contribute towards the corpus fund of Sri Guru Narasimha Billion Foundation Trust, Saligrama-Bangalore.”",
    dayEarnings: "Requesting donors to contribute at least one day's earnings of the year.",
    accept: "I accept the declaration and confirm my voluntary contribution of",
    contribution: "",
    continuePayment: "Continue to payment",
    creating: "Creating donation...",
    bankTransfer: "Arrange a bank transfer",
    payUpi: "Pay by UPI",
    donationRef: "Your donation reference",
    copyId: "Copy ID",
    qrInstructions: "Scan the trust's static QR using any UPI app. Enter ₹AMOUNT yourself, and add reference DONATION_ID in the payment note if your app allows it.",
    bankInstructions: "The Trust's pamphlet specifies QR payments up to ₹1,00,000. For this amount, contact the Treasurer at 94485 48165 for verified bank-transfer instructions. Include donation reference DONATION_ID in the transfer note if available.",
    verifyPayee: "Verify the payee before paying",
    confirmedPayee: "Payee: Sri Guru Narasimha Billion Foundation Trust",
    confirmBank: "Do not transfer until the Trust confirms the bank details directly.",
    staticQr: "This QR is static. It does not notify the website of payment. Your donation remains pending until the Trust verifies the bank credit.",
    bankTransferRequired: "Transfer instructions required",
    contactTreasurer: "Contact the Treasurer to confirm the receiving account details before transferring.",
    utrLabel: "UTR / bank reference number",
    utrPlaceholder: "Enter the UTR shown in your UPI app",
    submitUtr: "Submit UTR for verification",
    submitting: "Submitting...",
    paymentSubmitted: "Payment reference submitted",
    pendingMessage: "Your donation details are awaiting bank verification. You will receive an SMS after the Trust confirms the credit.",
    pendingStatus: "PENDING VERIFICATION",
    enterUtr: "Enter the UTR/reference number from your UPI payment.",
    donationError: "Could not load donation details. Please try again.",
    paymentError: "Could not submit the payment reference.",
    copyError: "Select and copy the donation reference manually.",
    fullNameRequired: "Please enter your full name.",
    invalidMobile: "Enter a valid 10-digit Indian mobile number.",
    invalidPin: "PIN code must contain exactly 6 digits.",
    mobilePaymentTip: "Paying on this phone? Tap “Open UPI app” instead of scanning the QR. Verify the payee, enter ₹AMOUNT, complete payment, then return here to submit your UTR.",
    errors: {
      "Amount is below the selected category minimum": "The amount is below the selected category minimum.",
      "Enter a valid 10-digit Indian mobile number": "Enter a valid 10-digit Indian mobile number.",
      "PIN code must contain exactly 6 digits": "PIN code must contain exactly 6 digits.",
      "Full name is required": "Full name is required.",
    },
  };
  const [step, setStep] = useState(1);
  const [amount, setAmount] = useState("365");
  const [category, setCategory] = useState("Regular");
  const [accepted, setAccepted] = useState(false);
  const [utr, setUtr] = useState("");
  const [donor, setDonor] = useState<DonorDetails>({
    full_name: "",
    guardian_name: "",
    mobile: "",
    pin_code: "",
    city: "",
    address: "",
  });
  const [donationId, setDonationId] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const donationReferencesRequest = useRef<Promise<DonationReferences> | null>(null);
  const stepPanelRef = useRef<HTMLDivElement>(null);
  const previousStepRef = useRef(step);

  useEffect(() => {
    if (previousStepRef.current === step) return;
    previousStepRef.current = step;
    const heading = stepPanelRef.current?.querySelector("h1");
    heading?.focus({ preventScroll: true });
    stepPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step]);

  function updateDonor(field: keyof DonorDetails, value: string) {
    setDonor((current) => ({ ...current, [field]: value }));
  }

  function loadDonationReferences() {
    const currentRequest = donationReferencesRequest.current;
    if (currentRequest) return currentRequest;

    const request = (async () => {
      let fundsResponse: Response;
      let categoriesResponse: Response;
      try {
        [fundsResponse, categoriesResponse] = await Promise.all([
          fetch(`${apiBase}/api/funds`),
          fetch(`${apiBase}/api/categories`),
        ]);
      } catch (reason) {
        if (reason instanceof TypeError) throw new Error(t.donationError);
        throw reason;
      }
      if (!fundsResponse.ok || !categoriesResponse.ok) {
        throw new Error(t.donationError);
      }

      const [funds, availableCategories]: [
        { id: string }[],
        { id: string; name_en: string }[],
      ] = await Promise.all([fundsResponse.json(), categoriesResponse.json()]);
      const fund = funds[0];
      const selectedCategory = availableCategories.find((item) => item.name_en === category);
      if (!fund || !selectedCategory) {
        throw new Error(kn ? "ದೇಣಿಗೆ ನಿಧಿ ಅಥವಾ ವರ್ಗವನ್ನು ಹೊಂದಿಸಿಲ್ಲ. ಟ್ರಸ್ಟ್ ಅನ್ನು ಸಂಪರ್ಕಿಸಿ." : "The donation fund or category is not configured. Please contact the Trust.");
      }

      return { fundId: fund.id, categoryId: selectedCategory.id };
    })();

    const trackedRequest = request.catch((reason: unknown) => {
      if (donationReferencesRequest.current === trackedRequest) {
        donationReferencesRequest.current = null;
      }
      throw reason;
    });
    donationReferencesRequest.current = trackedRequest;
    return trackedRequest;
  }

  function progressLabel(stepNumber: number) {
    const label = t.steps[stepNumber - 1];
    return kn ? `ಹಂತ ${stepNumber} / 5 · ${label}` : `Step ${stepNumber} of 5 · ${label}`;
  }

  async function createDonation() {
    setError("");
    setBusy(true);
    try {
      const references = await loadDonationReferences();

      const response = await fetch(`${apiBase}/api/donations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          donor: {
            ...donor,
            guardian_name: donor.guardian_name || null,
            pin_code: donor.pin_code || null,
            city: donor.city || null,
            address: donor.address || null,
          },
          fund_id: references.fundId,
          category_id: references.categoryId,
          amount,
          declaration_accepted: accepted,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        const detail = typeof result.detail === "string" ? t.errors[result.detail as keyof typeof t.errors] ?? (kn ? "ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ." : "Please check your details and try again.") : (kn ? "ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ." : "Please check your details and try again.");
        throw new Error(detail);
      }
      setDonationId(result.id);
      setStep(5);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t.donationError);
    } finally {
      setBusy(false);
    }
  }

  async function submitPayment() {
    setError("");
    if (!/^[A-Za-z0-9]{6,64}$/.test(utr.trim())) {
      setError(t.enterUtr);
      return;
    }

    setBusy(true);
    try {
      const response = await fetch(`${apiBase}/api/donations/${donationId}/payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ utr: utr.trim(), bank_account: "karnataka_bank" }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(typeof result.detail === "string" ? (kn ? (result.detail === "UTR has already been submitted" ? "ಈ UTR ಈಗಾಗಲೇ ಸಲ್ಲಿಸಲಾಗಿದೆ." : "ಪಾವತಿ ಉಲ್ಲೇಖ ಸಲ್ಲಿಸಲಾಗಲಿಲ್ಲ.") : result.detail) : t.paymentError);
      }
      setSubmitted(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t.paymentError);
    } finally {
      setBusy(false);
    }
  }

  async function copyDonationId() {
    try {
      await navigator.clipboard.writeText(donationId);
    } catch {
      setError(t.copyError);
    }
  }

  function next() {
    if (step === 3) {
      void loadDonationReferences().catch((reason: unknown) => {
        setError(reason instanceof Error ? reason.message : t.donationError);
      });
    }
    setStep((value) => Math.min(5, value + 1));
  }

  return (
    <>
      <SiteHeader />
      <main className="bg-[#f7f4fb] py-10">
        <div className="container-shell">
          <div role="list" aria-label={kn ? "ದೇಣಿಗೆ ಪ್ರಗತಿ" : "Donation progress"} className="mb-8 flex items-center justify-center gap-2 overflow-x-auto">
            {t.steps.map((label, index) => (
              <div key={label} role="listitem" className="flex shrink-0 items-center gap-2">
                <span aria-label={kn ? `${label}, ${index + 1} / 5` : `Step ${index + 1}: ${label}`} aria-current={step === index + 1 ? "step" : undefined} className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-bold ${step >= index + 1 ? "bg-[#32115e] text-[#f5c928]" : "bg-white text-[#817688]"}`}>{index + 1}</span>
                <span className="hidden text-xs font-semibold text-[#554a61] sm:block">{label}</span>
                {index < 4 && <ChevronRight size={15} className="text-[#b4abb8]" />}
              </div>
            ))}
          </div>

          <div ref={stepPanelRef} className="mx-auto max-w-5xl scroll-mt-32 overflow-hidden rounded-xl border border-[#32115e]/10 bg-white card-shadow">
            {step === 1 && (
              <section className="p-6 sm:p-10">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#087bc1]">{progressLabel(1)}</p>
                <h1 tabIndex={-1} className={`${kn ? "kannada" : ""} mt-2 text-2xl font-bold text-[#32115e]`}>{t.selectFund}</h1>
                <button onClick={next} className="mt-7 flex w-full items-start gap-4 rounded-lg border-2 border-[#f5c928] p-5 text-left">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#32115e] text-[#f5c928]"><Landmark /></div>
                  <div>
                    <p className={`${kn ? "kannada" : ""} font-bold text-[#32115e]`}>{kn ? "ಶ್ರೀ ಗುರು ನರಸಿಂಹ ಬಿಲಿಯನ್ ಫೌಂಡೇಶನ್ ಟ್ರಸ್ಟ್ – ಮೂಲನಿಧಿ" : "Sri Guru Narasimha Billion Foundation Trust – Corpus Fund"}</p>
                    <p className={`${kn ? "kannada" : ""} mt-2 text-sm leading-6 text-[#716777]`}>{t.corpusDescription}</p>
                  </div>
                </button>
              </section>
            )}

            {step === 2 && (
              <section className="p-6 sm:p-10">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#087bc1]">{progressLabel(2)}</p>
                <h1 tabIndex={-1} className={`${kn ? "kannada" : ""} mt-2 text-2xl font-bold text-[#32115e]`}>{t.donorDetails}</h1>
                <form className="mt-7 grid gap-5 md:grid-cols-2" noValidate onSubmit={(event) => {
                  event.preventDefault();
                  if (!donor.full_name.trim()) setError(t.fullNameRequired);
                  else if (!/^[6-9]\d{9}$/.test(donor.mobile)) setError(t.invalidMobile);
                  else if (donor.pin_code && !/^\d{6}$/.test(donor.pin_code)) setError(t.invalidPin);
                  else { setError(""); next(); }
                }}>
                  <Field label={t.fullName} language={language} required maxLength={40} value={donor.full_name} onChange={(event) => updateDonor("full_name", event.target.value)} placeholder={t.namePlaceholder} />
                  <Field label={t.guardian} language={language} maxLength={40} value={donor.guardian_name} onChange={(event) => updateDonor("guardian_name", event.target.value)} placeholder={t.optional} />
                  <Field label={t.mobile} language={language} required type="tel" pattern="[6-9][0-9]{9}" value={donor.mobile} onChange={(event) => updateDonor("mobile", event.target.value)} placeholder={t.mobilePlaceholder} />
                  <Field label={t.pin} language={language} pattern="[0-9]{6}" value={donor.pin_code} onChange={(event) => updateDonor("pin_code", event.target.value)} placeholder={kn ? "6 ಅಂಕಿಯ ಪಿನ್ ಕೋಡ್" : "6-digit PIN"} />
                  <Field label={t.city} language={language} value={donor.city} onChange={(event) => updateDonor("city", event.target.value)} placeholder={t.city} />
                  <div className="md:col-span-2">
                    <label className={`${kn ? "kannada" : ""} text-sm font-semibold text-[#554a61]`}>{t.address}</label>
                    <textarea value={donor.address} onChange={(event) => updateDonor("address", event.target.value)} className={`mt-2 min-h-24 w-full rounded-md border border-[#32115e]/15 px-4 py-3 outline-none focus:border-[#087bc1] ${kn ? "kannada" : ""}`} placeholder={t.optional} />
                  </div>
                  {error && <p role="alert" className="md:col-span-2 text-sm text-red-700">{error}</p>}
                  <button className={`${kn ? "kannada" : ""} md:col-span-2 mt-2 h-12 rounded-md bg-[#32115e] font-bold text-white`}>{t.continueAmount}</button>
                </form>
              </section>
            )}

            {step === 3 && (
              <section className="p-6 sm:p-10">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#087bc1]">{progressLabel(3)}</p>
                <h1 tabIndex={-1} className={`${kn ? "kannada" : ""} mt-2 text-2xl font-bold text-[#32115e]`}>{t.chooseAmount}</h1>
                <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {categories.map(([name, nameKn, minimum, description, descriptionKn]) => (
                    <button key={name} onClick={() => { setCategory(name); setAmount(minimum.replace(/[₹,]/g, "")); }} className={`rounded-lg border p-5 text-left ${category === name ? "border-[#f5c928] bg-[#fffdf0]" : "border-[#32115e]/10"}`}>
                      <p className={`${kn ? "kannada" : ""} font-bold text-[#32115e]`}>{kn ? nameKn : name}</p><p className="mt-2 text-xl font-bold text-[#087bc1]">{minimum}</p><p className={`${kn ? "kannada" : ""} mt-2 text-xs text-[#776c7d]`}>{kn ? descriptionKn : description}</p>
                    </button>
                  ))}
                </div>
                <label className={`${kn ? "kannada" : ""} mt-7 block text-sm font-semibold text-[#554a61]`}>{t.customAmount}</label>
                <input value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="numeric" min="1" type="number" className="mt-2 h-12 w-full rounded-md border border-[#32115e]/15 px-4 outline-none focus:border-[#087bc1]" />
                <button onClick={next} disabled={!Number(amount) || Number(amount) <= 0} className={`${kn ? "kannada" : ""} mt-6 h-12 w-full rounded-md bg-[#32115e] font-bold text-white disabled:opacity-40`}>{t.reviewDeclaration}</button>
              </section>
            )}

            {step === 4 && (
              <section className="p-6 sm:p-10">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#087bc1]">{progressLabel(4)}</p>
                <h1 tabIndex={-1} className={`${kn ? "kannada" : ""} mt-2 text-2xl font-bold text-[#32115e]`}>{t.declaration}</h1>
                <div className="mt-7 rounded-lg border border-[#32115e]/10 bg-[#faf9fc] p-6">
                  <p className={`${kn ? "kannada" : ""} leading-8 text-[#554a61]`}>{t.declarationText}</p>
                  <p className={`${kn ? "kannada" : ""} mt-5 text-sm font-semibold text-[#087bc1]`}>{t.dayEarnings}</p>
                </div>
                <label className={`${kn ? "kannada" : ""} mt-6 flex cursor-pointer items-start gap-3 text-sm leading-6`}>
                  <input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} className="mt-1 h-4 w-4" />
                  <span>{t.accept} <strong>₹{Number(amount || 0).toLocaleString("en-IN")}</strong>{t.contribution ? ` ${t.contribution}` : "."}</span>
                </label>
                {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
                <button disabled={!accepted || busy} onClick={createDonation} className={`${kn ? "kannada" : ""} mt-7 h-12 w-full rounded-md bg-[#32115e] font-bold text-white disabled:cursor-not-allowed disabled:opacity-40`}>
                  {busy ? t.creating : t.continuePayment}
                </button>
              </section>
            )}

            {step === 5 && !submitted && (
              <section className="p-6 sm:p-10">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#087bc1]">{progressLabel(5)} · {kn ? "ಕರ್ನಾಟಕ ಬ್ಯಾಂಕ್" : "Karnataka Bank"}</p>
                <h1 tabIndex={-1} className={`${kn ? "kannada" : ""} mt-2 text-2xl font-bold text-[#32115e]`}>{Number(amount) > 100000 ? t.bankTransfer : t.payUpi}</h1>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#f7f4fb] p-4">
                  <div><p className={`${kn ? "kannada" : ""} text-xs text-[#817688]`}>{t.donationRef}</p><p className="mt-1 font-bold text-[#32115e]">{donationId}</p></div>
                  <button onClick={copyDonationId} className={`flex items-center gap-2 rounded-md border border-[#32115e]/15 bg-white px-3 py-2 text-sm font-semibold text-[#32115e] ${kn ? "kannada" : ""}`}><Copy size={15} /> {t.copyId}</button>
                </div>
                <div className="mt-7 grid gap-8 lg:grid-cols-[1fr_.8fr]">
                  <div>
                    <p className={`${kn ? "kannada" : ""} text-sm leading-6 text-[#716777]`}>{Number(amount) > 100000
                      ? <>{t.bankInstructions.replace("DONATION_ID", donationId)}{kn && <> · <a className="font-semibold text-[#087bc1]" href="tel:+919448548165">94485 48165</a></>}</>
                      : <>{t.qrInstructions.replace("AMOUNT", Number(amount).toLocaleString("en-IN")).replace("DONATION_ID", donationId)}</>}</p>
                    <div className="mt-5 rounded-lg border border-[#d7b33e]/50 bg-[#fffdf1] p-5">
                      <p className={`flex items-center gap-2 text-sm font-bold text-[#32115e] ${kn ? "kannada" : ""}`}><LockKeyhole size={16} /> {t.verifyPayee}</p>
                      <p className={`${kn ? "kannada" : ""} mt-2 text-sm leading-6 text-[#716777]`}>{Number(amount) > 100000 ? t.confirmBank : t.confirmedPayee}</p>
                      {Number(amount) <= 100000 && <p className="mt-1 text-sm font-semibold text-[#32115e]">UPI ID: sgnbft@kbl</p>}
                    </div>
                    {Number(amount) <= 100000 && <p className={`${kn ? "kannada" : ""} mt-5 text-xs leading-5 text-[#817688]`}>{t.staticQr}</p>}
                  </div>
                  <div className="text-center">
                    {Number(amount) <= 100000 ? <>
                      <div className="mx-auto w-64 rounded-lg border border-[#32115e]/10 bg-white p-3">
                        <Image src="/kbl-upi-qr.png" alt={kn ? "ಶ್ರೀ ಗುರು ನರಸಿಂಹ ಬಿಲಿಯನ್ ಫೌಂಡೇಶನ್ ಟ್ರಸ್ಟ್‌ನ ಕರ್ನಾಟಕ ಬ್ಯಾಂಕ್ UPI QR" : "Karnataka Bank UPI QR for Sri Guru Narasimha Billion Foundation Trust"} width={240} height={240} className="h-auto w-full" priority />
                      </div>
                      <p className="mt-3 text-sm font-semibold text-[#32115e]">{kn ? "ಕರ್ನಾಟಕ ಬ್ಯಾಂಕ್ · UPI" : "Karnataka Bank · UPI"}</p>
                      <a href="upi://pay?pa=sgnbft%40kbl&pn=sri%20guru%20narasimha%20billion%20foundation%20trust&mc=8398&cu=INR" className={`mt-3 inline-flex h-11 items-center gap-2 rounded-md bg-[#087bc1] px-5 text-sm font-bold text-white ${kn ? "kannada" : ""}`}><Smartphone size={17} /> {kn ? "UPI ಆ್ಯಪ್ ತೆರೆಯಿರಿ" : "Open UPI app"}</a>
                      <p className={`mt-3 text-left text-xs leading-5 text-[#817688] lg:hidden ${kn ? "kannada" : ""}`}>{t.mobilePaymentTip.replace("AMOUNT", Number(amount).toLocaleString("en-IN"))}</p>
                    </> : <div className="mx-auto max-w-sm rounded-lg border border-[#f5c928] bg-[#fffdf1] p-7 text-left"><p className={`${kn ? "kannada" : ""} font-bold text-[#32115e]`}>{t.bankTransferRequired}</p><p className={`${kn ? "kannada" : ""} mt-2 text-sm leading-6 text-[#716777]`}>{t.contactTreasurer}</p></div>}
                  </div>
                </div>
                <div className="mt-8 border-t border-[#32115e]/10 pt-6">
                  <label className={`${kn ? "kannada" : ""} text-sm font-semibold text-[#554a61]`}>{t.utrLabel}</label>
                  <input value={utr} onChange={(event) => setUtr(event.target.value)} maxLength={64} className="mt-2 h-12 w-full rounded-md border border-[#32115e]/15 px-4" placeholder={t.utrPlaceholder} />
                  {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
                  <button onClick={submitPayment} disabled={busy} className={`${kn ? "kannada" : ""} mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#32115e] font-bold text-white disabled:opacity-50`}><Smartphone size={18} /> {busy ? t.submitting : t.submitUtr}</button>
                </div>
              </section>
            )}

            {step === 5 && submitted && (
              <section className="p-8 text-center sm:p-14">
                <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#174b28]/10 text-[#174b28]"><CheckCircle2 size={34} /></div>
                <h1 tabIndex={-1} className={`${kn ? "kannada" : ""} mt-5 text-2xl font-bold text-[#32115e]`}>{t.paymentSubmitted}</h1>
                <p className={`${kn ? "kannada" : ""} mx-auto mt-4 max-w-lg leading-7 text-[#62586a]`}>{t.pendingMessage}</p>
                <div className="mx-auto mt-6 max-w-sm rounded-lg bg-[#f7f4fb] p-5"><p className={`${kn ? "kannada" : ""} text-xs text-[#817688]`}>{t.donationRef}</p><p className="mt-2 font-bold text-[#087bc1]">{donationId}</p><p className={`${kn ? "kannada" : ""} mt-2 text-xs text-[#817688]`}>{t.pendingStatus}</p></div>
              </section>
            )}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function Field({ label, language, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; language: "kn" | "en" }) {
  return <label className={`${language === "kn" ? "kannada" : ""} text-sm font-semibold text-[#554a61]`}>{label}<input {...props} className="mt-2 h-12 w-full rounded-md border border-[#32115e]/15 px-4 font-normal outline-none focus:border-[#087bc1]" /></label>;
}
