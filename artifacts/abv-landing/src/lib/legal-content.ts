// Privacy Policy and Terms of Service text for attractionbyvideo.com.
// One source for both the /privacy and /terms pages. Keep it plain English,
// Canadian spelling, no dashes as punctuation.

export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  after?: string[];
}

export interface LegalDoc {
  title: string;
  updated: string;
  intro: string[];
  sections: LegalSection[];
}

const CONTACT = "jared@attractionbyvideo.com";

export const PRIVACY: LegalDoc = {
  title: "Privacy Policy",
  updated: "December 8, 2026",
  intro: [
    "Attraction by Video is run by The Chamberlain Group Ltd., a company based in Calgary, Alberta, Canada. In this policy, \"we\", \"us\" and \"our\" mean The Chamberlain Group Ltd. operating as Attraction by Video.",
    "This policy explains what personal information we collect through attractionbyvideo.com, our members site at members.attractionbyvideo.com, our coaching calls and our messages, how we use it, and the choices you have. We follow Canada's Personal Information Protection and Electronic Documents Act (PIPEDA) and Alberta's Personal Information Protection Act (PIPA).",
  ],
  sections: [
    {
      heading: "What we collect",
      bullets: [
        "Contact details you give us, such as your name, email address, phone number, brokerage or business name, city and YouTube channel, when you fill in a form, request an audit, book a call or join.",
        "Payment details. Payments are processed by Stripe. We see your name, billing email, the plan you bought and the last four digits of your card, but never your full card number.",
        "Member account information, such as your login email, your market, your business details, and what you create on the members site: scripts, notes, content plans, survey answers and voice recordings you choose to make for transcription.",
        "YouTube data, only if you connect your channel. The next section explains exactly what we read and how we use it.",
        "Calls and messages. We keep the emails, texts and Slack messages we exchange with you. Coaching and discovery calls may be recorded and transcribed so we can follow up properly, and we tell you when a call is being recorded.",
        "Website usage. Cookies and similar tools record pages viewed, time on page, clicks and how much of our videos you watch. See \"Cookies and measurement\" below.",
      ],
    },
    {
      heading: "YouTube data and Google sign in",
      paragraphs: [
        "When you click \"Confirm your YouTube\" on the members site, you sign in with Google and choose the channel to connect. We ask Google for read only access using these permissions:",
      ],
      bullets: [
        "View your YouTube account (youtube.readonly): your channel name and details, your list of videos, and each video's title, description, thumbnail, publish date and public comments.",
        "View YouTube Analytics reports for your channel (yt-analytics.readonly): views, watch time, audience retention, click through rate, subscribers gained and similar performance numbers.",
        "Your Google account email address (userinfo.email), so we can match the channel to your member account.",
      ],
      after: [
        "We cannot upload, edit, delete or comment on anything on your channel. The access is read only.",
        "We use this data only to run features you see on the members site: your channel dashboard, video performance in your content planner, coaching feedback on your videos, and title and thumbnail feedback. To generate written feedback, we send relevant video details (such as titles, thumbnails, transcripts and performance numbers) to our AI provider, Anthropic, which processes them for us under contract and does not use them to train its models.",
        "We do not sell your YouTube data, use it for advertising, or share it with anyone except the service providers that run these features for us. Our team only looks at it to coach you, to give you support you ask for, to keep the service secure, or when the law requires it.",
        "Attraction by Video's use and transfer of information received from Google APIs will adhere to the Google API Services User Data Policy (https://developers.google.com/terms/api-services-user-data-policy), including the Limited Use requirements.",
        "By connecting your channel you also agree to the YouTube Terms of Service (https://www.youtube.com/t/terms). Google's Privacy Policy (https://policies.google.com/privacy) explains how Google handles your data.",
        "The keys Google gives us are stored encrypted. You can disconnect your channel at any time in Settings on the members site, which deletes those keys right away, or remove our access in your Google account at https://myaccount.google.com/permissions. To have the YouTube data we have already stored deleted, email " + CONTACT + " and we will delete it within 30 days.",
      ],
    },
    {
      heading: "How we use your information",
      bullets: [
        "To deliver the membership, coaching, tools and services you signed up for.",
        "To answer your questions and follow up on calls and audits you requested.",
        "To bill you and manage your plan.",
        "To send you emails and texts about the service and, if you agreed to it, about our offers. You can opt out at any time.",
        "To measure and improve our website, our ads and the members site.",
        "To keep our services secure and meet our legal obligations.",
      ],
    },
    {
      heading: "Who we share it with",
      paragraphs: [
        "We do not sell your personal information. We share it only with service providers that help us run Attraction by Video, and only what they need to do that work. They include Stripe (payments), GoHighLevel (our CRM, email and texting), Vercel (website and members site hosting), Anthropic (AI feedback), Resend (email delivery), Slack (member communication), Meta (advertising measurement) and Microsoft Clarity (website analytics).",
        "We may also share information if the law requires it, to protect our rights or someone's safety, or as part of a sale or reorganization of our business, in which case this policy would continue to apply.",
      ],
    },
    {
      heading: "Cookies and measurement",
      paragraphs: [
        "We use cookies and similar tools, including Meta Pixel and Microsoft Clarity, to understand how visitors use our pages and to measure our advertising. This includes pages viewed, time on page, clicks and how much of our videos you watch. We do not record what you type into forms, except the contact details you choose to submit. Contact details you submit are shared with Meta in scrambled (hashed) form to measure our ads. You can block or clear cookies in your browser settings at any time.",
      ],
    },
    {
      heading: "Where your information is stored",
      paragraphs: [
        "Our service providers store information on servers in Canada and the United States. Information stored in another country is subject to that country's laws, and authorities there may be able to access it.",
      ],
    },
    {
      heading: "How long we keep it",
      paragraphs: [
        "We keep your information while you are a member or prospect and for as long as we need it afterwards to meet our legal, tax and accounting obligations. When we no longer need it, we delete it or make it anonymous.",
      ],
    },
    {
      heading: "Your choices",
      bullets: [
        "Ask us for a copy of the personal information we hold about you, or ask us to correct it.",
        "Ask us to delete your information, subject to what we must keep by law.",
        "Unsubscribe from marketing emails with the link in any email, or reply STOP to any text.",
        "Disconnect your YouTube channel at any time, as described above.",
        "Withdraw your consent to how we use your information, though some services may no longer work without it.",
      ],
      after: [
        "Email " + CONTACT + " for any of these and we will respond within 30 days. If you are not satisfied with our answer, you can contact the Office of the Information and Privacy Commissioner of Alberta or the Office of the Privacy Commissioner of Canada.",
      ],
    },
    {
      heading: "Security",
      paragraphs: [
        "We protect your information with access controls, encryption of sensitive keys and secure hosting. No system is perfectly secure, so if we learn of a breach that affects you, we will tell you as the law requires.",
      ],
    },
    {
      heading: "Children",
      paragraphs: [
        "Our services are for business owners and professionals. They are not meant for anyone under 18, and we do not knowingly collect information from children.",
      ],
    },
    {
      heading: "Changes to this policy",
      paragraphs: [
        "We may update this policy from time to time. The date at the top shows the latest version, and if a change is significant we will let members know by email.",
      ],
    },
    {
      heading: "Contact us",
      paragraphs: [
        "Questions about this policy or your information: " + CONTACT + ". The Chamberlain Group Ltd., operating as Attraction by Video, Calgary, Alberta, Canada.",
      ],
    },
  ],
};

export const TERMS: LegalDoc = {
  title: "Terms of Service",
  updated: "December 8, 2026",
  intro: [
    "These terms are an agreement between you and The Chamberlain Group Ltd., a company based in Calgary, Alberta, Canada, operating as Attraction by Video (\"we\", \"us\", \"our\"). They cover attractionbyvideo.com, the members site at members.attractionbyvideo.com, and the memberships, coaching, tools and services we sell. By using any of them, or by paying for a plan, you agree to these terms and to our Privacy Policy.",
  ],
  sections: [
    {
      heading: "What we provide",
      paragraphs: [
        "Attraction by Video helps service business owners, most of them real estate agents, get clients from YouTube. Depending on your plan, that can include lessons, frameworks, AI script and content tools, coaching calls, community access, and work our team does for you. The details of your plan are the ones shown when you bought it or agreed with us in writing.",
      ],
    },
    {
      heading: "Your account",
      paragraphs: [
        "Keep your login to yourself and your own team, and let us know right away if you think someone else has used it. You are responsible for what happens under your account. Please give us accurate information and keep it up to date.",
      ],
    },
    {
      heading: "Payments, renewals and cancelling",
      paragraphs: [
        "Payments are processed by Stripe. Plans are billed in advance and renew automatically each billing period until you cancel. Some plans have a setup fee or a minimum term, which is shown at checkout or in your written offer, and you agree to pay for that full term.",
        "You can cancel by emailing " + CONTACT + ". Cancelling stops future renewals, and you keep access until the end of the period you have already paid for. Fees already paid are not refundable, except where the law requires a refund or we agree to one in writing.",
        "If a payment fails, we may pause your access until it is resolved. We may change our prices, and we will give current members at least 30 days notice by email before a new price applies to them.",
      ],
    },
    {
      heading: "Your content",
      paragraphs: [
        "You own what you bring and create: your videos, scripts, notes, voice recordings and channel. You give us permission to store, process and display that content only as needed to provide the service to you, including sending it to the providers listed in our Privacy Policy. We will only use your name, results or videos in our marketing with your permission.",
      ],
    },
    {
      heading: "Our content",
      paragraphs: [
        "Our lessons, frameworks, templates, tools, software and brand belong to us. While you are a member, you may use them for your own business. You may not resell them, share your login with other businesses, copy the members site, or use our materials to build a competing program.",
      ],
    },
    {
      heading: "AI generated material",
      paragraphs: [
        "Many of our tools use AI to draft scripts, titles, ideas and feedback. AI can get facts wrong. Review everything before you publish it, check every number against its source, and make sure your content follows your brokerage, board and advertising rules. You are responsible for what you publish.",
      ],
    },
    {
      heading: "Results",
      paragraphs: [
        "We share real results from our own channel and our members, but every market and every agent is different. We do not guarantee any number of views, subscribers, leads, clients or sales. Your results depend on what you publish, how consistently you publish it and how you follow up with the people who reach out.",
      ],
    },
    {
      heading: "Connected services",
      paragraphs: [
        "Some features work by connecting accounts you hold with other companies, such as YouTube, Google and your CRM. Your use of those services is governed by their own terms, including the YouTube Terms of Service (https://www.youtube.com/t/terms). You can disconnect them at any time. We are not responsible for changes or outages on their side.",
      ],
    },
    {
      heading: "Using our services responsibly",
      paragraphs: [
        "Do not use our services to break the law, send spam, infringe someone else's rights, upload harmful code, or try to get into parts of our systems you have not been given access to. We may suspend or end access for anyone who does.",
      ],
    },
    {
      heading: "Ending access",
      paragraphs: [
        "You can stop using our services and cancel your plan at any time as described above. We may suspend or end your access if you break these terms or do not pay. If we close a program ourselves, we will refund the unused part of any period you have paid for.",
      ],
    },
    {
      heading: "Disclaimers and limits on liability",
      paragraphs: [
        "We work hard to keep everything accurate and running, but our services are provided as they are, without promises that they will always be available or error free. To the extent the law allows, we are not liable for indirect or consequential losses, such as lost profits, lost deals or lost data, and our total liability for any claim is limited to the fees you paid us in the 12 months before the claim.",
      ],
    },
    {
      heading: "Governing law",
      paragraphs: [
        "These terms are governed by the laws of Alberta and the federal laws of Canada that apply there. Any dispute will be handled in the courts of Calgary, Alberta, unless the law where you live gives you the right to use your local courts.",
      ],
    },
    {
      heading: "Changes to these terms",
      paragraphs: [
        "We may update these terms from time to time. The date at the top shows the latest version. If a change is significant, we will email members before it takes effect, and continuing to use our services after that means you accept the new terms.",
      ],
    },
    {
      heading: "Contact us",
      paragraphs: [
        "Questions about these terms: " + CONTACT + ". The Chamberlain Group Ltd., operating as Attraction by Video, Calgary, Alberta, Canada.",
      ],
    },
  ],
};
