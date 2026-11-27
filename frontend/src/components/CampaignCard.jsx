import Link from "next/link";
import Image from "next/image";
import { FiArrowUpRight, FiMapPin, FiShield } from "react-icons/fi";

export default function CampaignCard({ item }) {
  const progress = Math.min(100, Math.round((item.raised / item.goal) * 100));
  return (
    <article className="card group">
      <div className="relative h-[210px] overflow-hidden bg-[#e9eee8]">
        <Image src={item.image} alt={item.title} fill unoptimized className="object-cover transition duration-500 group-hover:scale-105" />
        <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-[#176b45]">{item.type}</span>
        {item.verified && <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-[#176b45] px-3 py-1.5 text-[10px] font-bold text-white"><FiShield /> Reviewed</span>}
      </div>
      <div className="p-5">
        <p className="text-[10px] font-black uppercase tracking-[.13em] text-[#c9434b]">{item.category}</p>
        <h3 className="mt-2 text-lg font-extrabold leading-snug tracking-[-.025em]">{item.title}</h3>
        <p className="mt-2 line-clamp-2 min-h-[42px] text-xs leading-5 text-[#748078]">{item.description}</p>
        <p className="mt-3 flex items-center gap-1 text-[11px] text-[#748078]"><FiMapPin /> {item.location}</p>
        <div className="mt-5 flex items-end justify-between">
          <div><p className="text-[10px] text-[#879188]">Raised so far</p><p className="mt-1 text-lg font-black text-[#176b45]">৳{item.raised.toLocaleString("en-BD")}</p></div>
          <p className="text-right text-[11px] font-bold text-[#536258]">Goal ৳{item.goal.toLocaleString("en-BD")}</p>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#edf1ed]"><div className="h-full rounded-full bg-[#176b45]" style={{ width: `${progress}%` }} /></div>
        <div className="mt-2 flex justify-between text-[10px] text-[#879188]"><span>{progress}% funded</span><span>{item.supporters} supporters</span></div>
        <Link href="/explore" className="mt-5 flex items-center justify-between border-t border-[#edf0ec] pt-4 text-xs font-extrabold text-[#176b45]">View details <FiArrowUpRight /></Link>
      </div>
    </article>
  );
}
