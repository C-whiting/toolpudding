import { Link } from './router'
import { publisher, policyEffectiveDate } from './publisher'

const effectiveDateLabel = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(`${policyEffectiveDate}T00:00:00Z`))

function PublisherIdentity() {
  return publisher.name && <p>{publisher.websiteName} is operated by {publisher.name}.</p>
}

function EmailLink({ email }) {
  return <a href={`mailto:${email}`}>{email}</a>
}

function ContactDetails({ purpose = 'support' }) {
  const email = purpose === 'privacy' ? publisher.privacyEmail : publisher.contactEmail
  return <p>{purpose === 'privacy' ? 'For privacy inquiries, email ' : 'For general support, email '}<EmailLink email={email} />. Please leave private files and other people's information out of your message.</p>
}

export default function InformationPage({ page }) {
  return <section className="privacy-page"><h1>{page.label}</h1>
    {page.label === 'About' && <>
      <p>ToolPudding makes small tools for everyday annoyances. Resize a picture, untangle a date, find a name, or let a wheel settle dinner. No account required. Pudding optional.</p>
      <PublisherIdentity />
      <h2>Useful first, fuss second</h2><p>Our tools run in your browser. Your images, dates, names, and wheel entries are processed on your device, without sending them to a processing server. Favorites and wheel lists can stay in this browser so you can pick up where you left off.</p>
      <h2>Know what the tool does</h2><p>Each tool explains its limits: business days skip weekends but not holidays, name ideas are not availability checks, and every wheel entry gets its own chance. Small print should help you, not hide the spoon.</p>
      <p>Read our <Link href="/privacy/">Privacy policy</Link> or visit <Link href="/contact/">Contact</Link> for feedback information.</p><ContactDetails />
    </>}
    {page.label === 'Contact' && <>
      <p>Found a wobble in the pudding? Useful bug reports tell us what you expected and what happened instead.</p><PublisherIdentity /><ContactDetails />
      <h2>Privacy and feedback</h2>
      <p>Privacy inquiries: <EmailLink email={publisher.privacyEmail} />. General feedback and suggestions: <EmailLink email={publisher.feedbackEmail} />.</p>
      <h2>What helps with a problem report</h2><ul><li>The tool name and page address.</li><li>Your browser and device, plus the steps that caused the problem.</li><li>The error text and a small, non-sensitive example, if possible.</li></ul>
      <p>For a feature suggestion, describe the task you want to finish. Please do not send original photos, private dates, or lists of real people's names.</p>
      <h2>Before you clear browser data</h2><p>Copy your saved names and wheel choices somewhere safe. Clearing site data removes them; we do not keep a server copy to restore.</p>
    </>}
    {page.label === 'Privacy' && <>
      <p className="policy-date">Effective date: <time dateTime={policyEffectiveDate}>{effectiveDateLabel}</time></p>
      <p>ToolPudding's tools process your inputs locally in your browser. No account is needed.</p>
      <PublisherIdentity />
      <h2>Your inputs stay on your device</h2><p>Image Resizer opens, resizes, and exports images locally. Date Calculator works with the dates you enter. Name Generator creates suggestions locally, and Random Choice Wheel selects from your list locally. These tools do not upload your files or send these inputs to us.</p>
      <h2>Saved in this browser</h2><p>Name Generator saves favorites and Random Choice Wheel saves choices in localStorage on this device. This storage is separate from cookies. It is not synced across devices. Clearing site data removes these lists; private browsing or blocked storage can stop them from being retained. Copy anything you want to keep before clearing data or leaving if a storage warning appears.</p>
      <h2>Hosting and external links</h2><p>Your browser requests site files from Netlify, our hosting provider. Hosting infrastructure may keep standard access logs, such as IP addresses and request times. This is separate from local tool processing.</p><p>Optional domain-search links open Namecheap and pass the suggested domain in the URL. That site's privacy policy applies. ToolPudding does not check domain availability.</p>
      <h2>Analytics, advertising, and cookies</h2><p>ToolPudding currently includes no analytics or advertising scripts and sets no cookies. If that changes, this policy will be updated to describe the services and applicable privacy choices before they are activated.</p>
      <h2>When you email us</h2><p>If you email us, we receive your email address and message so we can respond. Our domain email aliases use Namecheap forwarding to the operator's mailbox. Your email provider, the forwarding service, and the receiving mailbox provider process that correspondence. This is separate from using the tools, which do not send us your inputs.</p><p>Do not email private files or other people's information. To ask about or request deletion of correspondence you have sent us, use the privacy contact below.</p>
      <h2>Questions and policy updates</h2><ContactDetails purpose="privacy" /><p>Changes will be published here with an updated effective date. See <Link href="/contact/">Contact</Link> for guidance on reporting a problem without sharing private inputs.</p>
    </>}
    {page.label === 'Terms' && <>
      <p className="policy-date">Effective date: <time dateTime={policyEffectiveDate}>{effectiveDateLabel}</time></p>
      <p>ToolPudding offers free browser tools for everyday tasks. Use them lawfully and only with files and information you are entitled to use.</p>
      <PublisherIdentity />
      <h2>Check results that matter</h2><p>Tools are provided as available, without a promise that every result will suit every purpose. Verify important results independently. Date Calculator is not a source of legal, financial, or official deadline advice. Business days exclude weekends, not holidays; month-end and range-counting rules are explained on the tool page.</p>
      <h2>Names, drawings, and images</h2><p>Generated names are suggestions, not trademark clearance or domain availability checks. Wheel entries have equal chances per line; duplicates change a name's overall chances. The wheel is a convenience picker, not an independently certified drawing service. Resizing may change image quality, transparency, format, or animation as described in the tool.</p>
      <h2>Your data and browser</h2><p>Keep copies of files and lists you need. Browser storage can be cleared or become unavailable, and we cannot recover data that exists only on your device. Browser capabilities and device memory can limit processing.</p>
      <h2>External services and changes</h2><p>External links lead to services with their own terms and privacy policies. Tools may be updated or unavailable from time to time. Nothing here limits rights that cannot be excluded under applicable law.</p><p>See <Link href="/privacy/">Privacy</Link> for data handling and <Link href="/contact/">Contact</Link> for feedback information.</p><ContactDetails />
    </>}
    <Link href="/">Back to all tools</Link>
  </section>
}
