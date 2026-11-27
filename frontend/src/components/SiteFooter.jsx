import Link from "next/link";
import { FiArrowUpRight, FiFacebook, FiInstagram, FiMail } from "react-icons/fi";

export default function SiteFooter() {
  return (
    <footer className="bg-[#102d20] text-white">
      <div className="container-shell grid gap-12 py-16 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" className="text-2xl font-black tracking-[-.06em]">shohayok<span className="text-[#ef7779]">.</span></Link>
          <p className="mt-4 max-w-xs text-sm leading-7 text-white/65">Small acts of kindness can create a lasting impact. Be part of a community that shows up for one another.</p>
          <div className="mt-5 flex gap-3 text-lg text-white/75"><FiFacebook /><FiInstagram /><FiMail /></div>
        </div>
        <div>
          <h3 className="text-xs font-black uppercase tracking-[.15em] text-white/45">Discover</h3>
          <div className="mt-5 flex flex-col gap-3 text-sm text-white/75">
            <Link href="/explore">Explore posts</Link><Link href="/events">Events</Link><Link href="/#our-work">Our impact</Link>
          </div>
        </div>
        <div>
          <h3 className="text-xs font-black uppercase tracking-[.15em] text-white/45">Get involved</h3>
          <div className="mt-5 flex flex-col gap-3 text-sm text-white/75">
            <Link href="/create-post">Create a post</Link><Link href="/register">Join Shohayok</Link><Link href="/login">My account</Link>
          </div>
        </div>
        <div>
          <h3 className="text-xs font-black uppercase tracking-[.15em] text-white/45">Have a question?</h3>
          <p className="mt-5 text-sm leading-7 text-white/65">We would love to hear from you and help you make a difference.</p>
          <a href="mailto:hello@shohayok.org" className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-white">hello@shohayok.org <FiArrowUpRight /></a>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-shell flex flex-col justify-between gap-3 py-5 text-xs text-white/45 sm:flex-row">
          <span>© 2026 Shohayok. Made for a kinder world.</span>
          <span>Privacy · Terms · Transparency</span>
        </div>
      </div>
    </footer>
  );
}
