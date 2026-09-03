import { FormEvent, useEffect, useRef, useState } from "react";
import "./Advisors.css";

const STRIPE_PAYMENT_LINK = "https://buy.stripe.com/8x228r6y76c7cWJ6n10Ny0x";
const GHL_WEBHOOK_URL = import.meta.env.NEXT_PUBLIC_GHL_ADVISOR_WEBHOOK ?? "";
const META_DESCRIPTION =
  "A four hour live training on Zoom with Jared Chamberlain, in partnership with Jim Chamberlain and Experior Financial Group.";

type FieldName = "firstName" | "lastName" | "email" | "phone" | "channelUrl";
type FormValues = Record<FieldName, string>;
type FormErrors = Partial<Record<FieldName, string>>;

const emptyForm: FormValues = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  channelUrl: "",
};

const details = [
  ["Mon, Sept 28, 2026", "Date"],
  ["11 AM to 3 PM MT", "Live on Zoom (1 PM to 5 PM ET)"],
  ["Recorded", "You keep the full session"],
  ["$500 CAD + tax", "Per person, one payment"],
];

const stats = [
  ["$3.9M+", "In commission income from one YouTube channel"],
  ["210 leads", "From one video in two days"],
  ["36", "Warm appointments in January 2026"],
  ["Weekly since June 2020", "Never missed a week"],
];

function setMeta(name: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.name = name;
    document.head.appendChild(element);
  }
  element.content = content;
}

function setPropertyMeta(property: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute("property", property);
    document.head.appendChild(element);
  }
  element.content = content;
}

function useAdvisorMeta(confirmed = false) {
  useEffect(() => {
    const title = "The Advisor Attraction Intensive | Attraction by Video";
    document.title = title;
    setMeta("description", META_DESCRIPTION);
    setMeta("robots", confirmed ? "noindex, nofollow" : "index, follow");
    setPropertyMeta("og:title", title);
    setPropertyMeta("og:description", META_DESCRIPTION);
    setPropertyMeta("og:image", "https://attractionbyvideo.com/opengraph.jpg");

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = confirmed
      ? "https://attractionbyvideo.com/advisors/confirmed"
      : "https://attractionbyvideo.com/advisors";
  }, [confirmed]);
}

function Eyebrow() {
  return (
    <div className="adv-eyebrow">
      <span aria-hidden="true" />
      THE ADVISOR ATTRACTION INTENSIVE
    </div>
  );
}

function Wordmark({ small = false }: { small?: boolean }) {
  return (
    <div className={small ? "adv-wordmark adv-wordmark-small" : "adv-wordmark"}>
      Attraction
      <br />
      <span>by</span> Video
    </div>
  );
}

function Footer({ confirmed = false }: { confirmed?: boolean }) {
  return (
    <footer className={`adv-footer${confirmed ? " adv-footer-confirmed" : ""}`}>
      {!confirmed && <Wordmark />}
      <p>A live training by Attraction by Video in partnership with Jim Chamberlain and Experior Financial Group.</p>
      <a href="mailto:jared@attractionbyvideo.com">jared@attractionbyvideo.com</a>
      <small>2026 Attraction by Video. All rights reserved.</small>
    </footer>
  );
}

function scrollToRegister() {
  document.getElementById("register")?.scrollIntoView({ behavior: "smooth" });
}

export function Advisors() {
  useAdvisorMeta();
  const [values, setValues] = useState(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [videoAttempt, setVideoAttempt] = useState(0);
  const [showSoundPrompt, setShowSoundPrompt] = useState(true);
  const [formVisible, setFormVisible] = useState(false);
  const registerRef = useRef<HTMLElement>(null);
  const inputRefs = useRef<Partial<Record<FieldName, HTMLInputElement | null>>>({});

  useEffect(() => {
    const section = registerRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => setFormVisible(entry.isIntersecting), {
      threshold: 0,
    });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const validate = () => {
    const next: FormErrors = {};
    if (!values.firstName.trim()) next.firstName = "Enter your first name.";
    if (!values.lastName.trim()) next.lastName = "Enter your last name.";
    if (!values.email.trim()) next.email = "Enter your email.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
      next.email = "Enter a valid email address.";
    if (!values.phone.trim()) next.phone = "Enter your phone number.";
    else if (values.phone.replace(/\D/g, "").length < 10)
      next.phone = "Enter a phone number with at least 10 digits.";
    setErrors(next);
    const firstInvalid = (Object.keys(next) as FieldName[])[0];
    inputRefs.current[firstInvalid]?.focus();
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!validate()) return;
    setSubmitting(true);

    const email = values.email.trim().toLowerCase();
    let digits = values.phone.replace(/\D/g, "");
    if (digits.length === 11 && digits.startsWith("1")) digits = digits.slice(1);
    const phone = `+1${digits}`;
    const rawChannelUrl = values.channelUrl.trim();
    const channelUrl =
      rawChannelUrl && !/^https?:\/\//i.test(rawChannelUrl)
        ? `https://${rawChannelUrl}`
        : rawChannelUrl;
    const params = new URLSearchParams(window.location.search);
    const payload = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email,
      phone,
      channelUrl,
      utmSource: params.get("utm_source") || "other",
      utmCampaign: params.get("utm_campaign") || "advisor-intensive-sep2026",
      page: "/advisors",
      event: "advisor-intensive-sep2026",
    };

    if (GHL_WEBHOOK_URL) {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 4000);
      try {
        const response = await fetch(GHL_WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          keepalive: true,
          signal: controller.signal,
        });
        if (!response.ok) console.error(`Advisor registration webhook failed: ${response.status}`);
      } catch (error) {
        console.error("Advisor registration webhook failed:", error);
      } finally {
        window.clearTimeout(timeout);
      }
    }

    sessionStorage.setItem("advisorIntensiveEmail", email);
    window.location.assign(
      `${STRIPE_PAYMENT_LINK}?prefilled_email=${encodeURIComponent(email)}&client_reference_id=${encodeURIComponent(email)}`,
    );
  };

  const field = (
    name: FieldName,
    label: string,
    type: string,
    required: boolean,
    placeholder?: string,
  ) => (
    <div className="adv-field">
      <label htmlFor={`advisor-${name}`}>{label}</label>
      <input
        ref={(element) => {
          inputRefs.current[name] = element;
        }}
        id={`advisor-${name}`}
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        value={values[name]}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `advisor-${name}-error` : undefined}
        onChange={(event) => {
          setValues((current) => ({ ...current, [name]: event.target.value }));
          if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
        }}
      />
      {errors[name] && (
        <span className="adv-error" id={`advisor-${name}-error`}>
          {errors[name]}
        </span>
      )}
    </div>
  );

  return (
    <div className="adv-page">
      <main>
        <section className="adv-hero">
          <Eyebrow />
          <div className="adv-kicker">For financial and insurance advisors</div>
          <h1>
            Build a YouTube channel that brings you <span>clients</span>.
          </h1>
          <p className="adv-subhead">{META_DESCRIPTION}</p>
          <div className="adv-video">
            <iframe
              key={videoAttempt}
              src="https://iframe.mediadelivery.net/embed/712748/ad0a0e97-bd9e-4ff5-a107-a3d1d8e1de50?autoplay=true&muted=false&preload=true"
              title="The Advisor Attraction Intensive: what the day is and who it is for"
              loading="lazy"
              allow="autoplay;accelerometer;gyroscope;encrypted-media;picture-in-picture;"
              allowFullScreen
            />
            {showSoundPrompt && (
              <button
                className="adv-sound-prompt"
                type="button"
                aria-label="Turn on video sound"
                onClick={() => {
                  setVideoAttempt((attempt) => attempt + 1);
                  setShowSoundPrompt(false);
                }}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M11 5 6.8 8.5H3v7h3.8L11 19V5Zm4.2 3.1a5.5 5.5 0 0 1 0 7.8M17.8 5.5a9 9 0 0 1 0 13" />
                </svg>
                <span>Turn on sound</span>
              </button>
            )}
          </div>
          <p className="adv-caption">Watch this first. It is about three minutes and it covers what the day is and who it is for.</p>
          <button className="adv-primary" type="button" onClick={scrollToRegister}>
            Hold my spot: $500 CAD + tax
          </button>
        </section>

        <section className="adv-details">
          <div className="adv-details-grid">
            {details.map(([value, label]) => (
              <div className="adv-detail-card" key={value}>
                <strong>{value}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="adv-section adv-cover">
          <div className="adv-container">
            <h2>Half one is the five mistakes. Half two is the build.</h2>
            <div className="adv-cover-grid">
              <article className="adv-card">
                <b className="adv-index">01</b>
                <h3>The five mistakes</h3>
                <p>The first two hours are the five mistakes that stop almost every advisor channel before it works: making videos for other advisors instead of the person who needs you, treating YouTube like social media when it is a search engine, buying gear before you know what you are going to say, ending a good video with nowhere for the viewer to go, and stopping about two months before it starts working. All five are fixable and we fix them in the room.</p>
              </article>
              <article className="adv-card">
                <b className="adv-index">02</b>
                <h3>Build your system</h3>
                <p>The second two hours are the build. We take the questions your clients already ask you, turn them into a list of videos worth making, set up the one thing that turns a viewer into a name in your inbox, and give you a weekly routine you can keep while you are still running a practice.</p>
              </article>
            </div>
            <article className="adv-card adv-who">
              <div className="adv-label">Who this is for</div>
              <p>An advisor starting from close to zero, or one with a handful of videos up and nothing to show for them. If you already have a channel bringing you clients every month, you do not need this day. The group stays small enough that Jared can look at your situation instead of talking in general terms.</p>
            </article>
          </div>
        </section>

        <section className="adv-section adv-teacher">
          <div className="adv-container">
            <h2>Taught by someone who still does this every week.</h2>
            <div className="adv-teacher-grid">
              <img src={`${import.meta.env.BASE_URL}images/jared-speaking-studio.jpg`} alt="Jared Chamberlain" />
              <div>
                <p className="adv-teacher-copy">Jared Chamberlain runs a 25-person real estate team in Calgary and has published a YouTube video every week since June 2020. That channel is the main reason the team's phone rings. He teaches the same system to service business owners through Attraction by Video.</p>
                <div className="adv-stats">
                  {stats.map(([value, label]) => (
                    <div className="adv-stat" key={value}>
                      <strong>{value}</strong>
                      <span>{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <article className="adv-card adv-partner">
              <div className="adv-label">In partnership with Jim Chamberlain and Experior Financial Group</div>
              <p>Jim Chamberlain leads the Chamberlain Experior Group in Calgary, part of Experior Financial Group. This training was organised with Jim for Experior advisors and their teams across Canada.</p>
            </article>
          </div>
        </section>

        <section className="adv-register" id="register" ref={registerRef}>
          <div className="adv-form-wrap">
            <h2>Hold your spot.</h2>
            <p>Five fields, then a secure Stripe payment. Your spot is confirmed the moment the payment goes through.</p>
            <form onSubmit={handleSubmit} noValidate>
              <div className="adv-fields">
                {field("firstName", "First name", "text", true)}
                {field("lastName", "Last name", "text", true)}
                {field("email", "Email", "email", true)}
                {field("phone", "Phone", "tel", true)}
                {field("channelUrl", "YouTube channel URL (optional)", "url", false, "Leave blank if you do not have one yet")}
              </div>
              <button className="adv-submit" type="submit" disabled={submitting} aria-busy={submitting}>
                {submitting ? "Holding your spot..." : "Continue to payment: $500 CAD + tax"}
              </button>
            </form>
            <small>You will be taken to a secure Stripe checkout. Tax is added at checkout based on your province. Recording included. The session runs with a minimum of five advisors.</small>
          </div>
        </section>
      </main>
      <Footer />
      <div className={`adv-sticky${formVisible ? " adv-sticky-hidden" : ""}`}>
        <button type="button" onClick={scrollToRegister}>Hold my spot: $500 + tax</button>
      </div>
    </div>
  );
}

export function AdvisorsConfirmed() {
  useAdvisorMeta(true);
  return (
    <div className="adv-page adv-confirmed">
      <header><Wordmark small /></header>
      <main>
        <Eyebrow />
        <h1>Your spot is <span>held</span>.</h1>
        <p>Watch your inbox for the confirmation email from Attraction by Video. The Zoom link and a calendar invite arrive with it. If the email is not there in ten minutes, check spam, then email jared@attractionbyvideo.com.</p>
        <div className="adv-confirmed-details">Monday, September 28, 2026. 11 AM to 3 PM Mountain Time (1 PM to 5 PM Eastern). Live on Zoom.</div>
        <a className="adv-primary" href="https://attractionbyvideo.com">Back to attractionbyvideo.com</a>
      </main>
      <Footer confirmed />
    </div>
  );
}