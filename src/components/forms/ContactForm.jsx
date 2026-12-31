import { useState } from 'preact/hooks';
import { MapPin, Mail, Building2 } from 'lucide-preact';

const CONTACT_EMAIL = 'a.islam@lboro.ac.uk';
const CONTACT_ENDPOINT = import.meta.env.PUBLIC_CONTACT_ENDPOINT;

const SUBJECT_LABELS = {
    collaboration: 'Research Collaboration',
    phd: 'PhD Opportunity',
    postdoc: 'Postdoctoral Positions',
    other: 'General Inquiry',
};

function buildMailtoUrl({ name, email, subject, message }) {
    const subjectText = `[Bioengineering Lab] ${SUBJECT_LABELS[subject] || 'Inquiry'} — ${name}`;
    const bodyText = `Name: ${name}\nReply-To: ${email}\nTopic: ${SUBJECT_LABELS[subject] || subject}\n\n${message}`;
    return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subjectText)}&body=${encodeURIComponent(bodyText)}`;
}

export default function ContactForm() {
    const [status, setStatus] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [mailtoUrl, setMailtoUrl] = useState('');
    const [draftText, setDraftText] = useState('');
    const [copyState, setCopyState] = useState('idle');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const data = new FormData(form);

        // Honeypot check — silently ignore automated spam submissions
        if (data.get('_gotcha')) {
            return;
        }

        const payload = {
            name: String(data.get('name') || '').trim(),
            email: String(data.get('email') || '').trim(),
            subject: String(data.get('subject') || '').trim(),
            message: String(data.get('message') || '').trim(),
        };

        setIsLoading(true);
        setStatus('');
        setErrorMessage('');
        setCopyState('idle');

        if (CONTACT_ENDPOINT) {
            try {
                const response = await fetch(CONTACT_ENDPOINT, {
                    method: 'POST',
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(payload),
                });

                if (!response.ok) {
                    throw new Error(`Request failed (${response.status})`);
                }

                setStatus('success');
                form.reset();
            } catch {
                const fallbackUrl = buildMailtoUrl(payload);
                setMailtoUrl(fallbackUrl);
                setDraftText(`To: ${CONTACT_EMAIL}\nSubject: [Bioengineering Lab] ${SUBJECT_LABELS[payload.subject] || 'Inquiry'} — ${payload.name}\n\n${payload.message}\n\nFrom: ${payload.name} <${payload.email}>`);
                setStatus('error');
                setErrorMessage('We could not send your message automatically. Please send it directly using your email app or copy it below.');
            } finally {
                setIsLoading(false);
            }
            return;
        }

        // Static site fallback when no PUBLIC_CONTACT_ENDPOINT is configured:
        // Never silently discard inquiries — open a pre-filled email draft and provide copy fallback.
        const url = buildMailtoUrl(payload);
        setMailtoUrl(url);
        setDraftText(`To: ${CONTACT_EMAIL}\nSubject: [Bioengineering Lab] ${SUBJECT_LABELS[payload.subject] || 'Inquiry'} — ${payload.name}\n\n${payload.message}\n\nFrom: ${payload.name} <${payload.email}>`);
        setStatus('mailto');
        setIsLoading(false);
        window.location.href = url;
    };

    const handleCopyDraft = () => {
        if (!draftText) return;
        navigator.clipboard.writeText(draftText).then(() => {
            setCopyState('copied');
            setTimeout(() => setCopyState('idle'), 2500);
        }).catch(() => {
            setCopyState('error');
        });
    };

    return (
        <section id="contact" class="py-16 bg-surface/40">
            <div class="max-container">
                <div class="section-header">
                    <span class="section-eyebrow">Connect</span>
                    <h2 class="section-title">Get in Touch</h2>
                    <p class="section-subtitle">Interested in collaboration or joining our lab? Send us a message.</p>
                </div>

                <div class="contact-grid grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
                    <div class="lg:col-span-1">
                        <div class="contact-info card-surface p-8 h-full">
                            <h3 class="text-xl font-bold mb-6 font-display">Contact Information</h3>
                            <div class="space-y-6">
                                <div class="flex items-start gap-4">
                                    <div class="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                                        <MapPin size={20} aria-hidden="true" />
                                    </div>
                                    <div>
                                        <p class="font-bold mb-1">Location</p>
                                        <p class="text-text-secondary text-sm">Loughborough University, UK</p>
                                    </div>
                                </div>
                                <div class="flex items-start gap-4">
                                    <div class="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                                        <Mail size={20} aria-hidden="true" />
                                    </div>
                                    <div>
                                        <p class="font-bold mb-1">Email</p>
                                        <a href={`mailto:${CONTACT_EMAIL}`} class="text-primary hover:underline text-sm font-medium">{CONTACT_EMAIL}</a>
                                    </div>
                                </div>
                                <div class="flex items-start gap-4">
                                    <div class="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                                        <Building2 size={20} aria-hidden="true" />
                                    </div>
                                    <div>
                                        <p class="font-bold mb-1">Department</p>
                                        <p class="text-text-secondary text-sm">Department of Chemical Engineering</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="lg:col-span-2">
                        <form onSubmit={handleSubmit} class="contact-form card-surface p-8">
                            {/* Honeypot field for bot filtering */}
                            <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" class="hidden" aria-hidden="true" />

                            <div class="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                                <div class="form-group">
                                    <label for="contact-name" class="form-label">Name</label>
                                    <input type="text" id="contact-name" name="name" placeholder="Your Name" required class="form-input" />
                                </div>
                                <div class="form-group">
                                    <label for="contact-email" class="form-label">Email</label>
                                    <input type="email" id="contact-email" name="email" placeholder="Your Email" required class="form-input" />
                                </div>
                            </div>
                            <div class="form-group mb-5">
                                <label for="contact-subject" class="form-label">Subject</label>
                                <select id="contact-subject" name="subject" required class="form-input form-select">
                                    <option value="">Select a subject</option>
                                    <option value="collaboration">Research Collaboration</option>
                                    <option value="phd">PhD Opportunity</option>
                                    <option value="postdoc">Postdoctoral Positions</option>
                                    <option value="other">General Inquiry</option>
                                </select>
                            </div>
                            <div class="form-group mb-6">
                                <label for="contact-message" class="form-label">Message</label>
                                <textarea id="contact-message" name="message" rows="5" placeholder="How can we help you?" required class="form-input form-textarea"></textarea>
                            </div>

                            {status === 'success' && (
                                <div role="status" aria-live="polite" class="mb-6 p-4 bg-success/15 text-success border border-success/30 rounded-lg text-sm font-medium">
                                    Thank you! Your message has been sent successfully. We will get back to you soon.
                                </div>
                            )}

                            {status === 'mailto' && (
                                <div role="status" aria-live="polite" class="mb-6 p-4 bg-primary/10 text-text border border-primary/25 rounded-lg text-sm space-y-3">
                                    <p class="font-medium">
                                        Your email draft is ready for <a href={`mailto:${CONTACT_EMAIL}`} class="text-primary underline">{CONTACT_EMAIL}</a>. Click below if your email client did not open automatically.
                                    </p>
                                    <div class="flex flex-wrap gap-3">
                                        <a href={mailtoUrl} class="pill-button small">Open Email App</a>
                                        <button type="button" onClick={handleCopyDraft} class="small-pill">
                                            {copyState === 'copied' ? 'Copied!' : copyState === 'error' ? 'Copy failed' : 'Copy Message'}
                                        </button>
                                    </div>
                                    {copyState === 'error' && (
                                        <p class="text-xs text-error">
                                            Could not copy automatically — please use Open Email App or email {CONTACT_EMAIL} directly.
                                        </p>
                                    )}
                                </div>
                            )}

                            {status === 'error' && (
                                <div role="alert" aria-live="assertive" class="mb-6 p-4 bg-error/10 text-error border border-error/30 rounded-lg text-sm space-y-3">
                                    <p class="font-medium">{errorMessage}</p>
                                    <div class="flex flex-wrap gap-3">
                                        <a href={mailtoUrl} class="pill-button small">Open Email App</a>
                                        <button type="button" onClick={handleCopyDraft} class="small-pill">
                                            {copyState === 'copied' ? 'Copied!' : copyState === 'error' ? 'Copy failed' : 'Copy Message'}
                                        </button>
                                    </div>
                                    {copyState === 'error' && (
                                        <p class="text-xs text-error">
                                            Could not copy automatically — please use Open Email App or email {CONTACT_EMAIL} directly.
                                        </p>
                                    )}
                                </div>
                            )}

                            <button type="submit" class="pill-button w-full" disabled={isLoading}>
                                {isLoading ? (
                                    <>
                                        <span class="spinner" aria-hidden="true"></span>
                                        <span>Sending...</span>
                                    </>
                                ) : CONTACT_ENDPOINT ? 'Send Message' : 'Prepare Email'}
                            </button>

                            {!CONTACT_ENDPOINT && (
                                <p class="mt-3 text-xs text-text-tertiary text-center">
                                    Opens a pre-filled email draft in your default email client — no data is stored on this site.
                                </p>
                            )}
                        </form>
                    </div>
                </div>
            </div>
        </section>
    );
}
