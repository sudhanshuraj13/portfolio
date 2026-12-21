import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Award, CalendarDays, Play, MapPin, GraduationCap, BriefcaseBusiness } from "lucide-react";
import { Site, Socials, Work } from "@/components/Site";
import { Postcard } from "@/components/Postcard";
import { OverviewLinks } from "@/components/OverviewLinks";
import profile,{ projects } from "@/profile";

export default function Home() {
  return <Site>
    <section className="hero">
      <div className="wrap intro">
        <div className="bio">
          <div className="identity">
            <Image src="/profile.png" alt="Sudhanshu Raj" width={62} height={62} priority/>
            <div><span className="availability"><i/>Open to opportunities</span>
              <span className="location"><MapPin size={14}/>{profile.location}</span></div>
          </div>
          <h1>{profile.name}<em>.</em></h1>
          <p className="role">{profile.role}</p>
          <p className="lead">I’m naturally curious about how things work and how they can work better. I build AI-powered applications and backend systems that solve problems people actually face.</p>
          <div className="actions">
            <Link href="#work" className="btn primary">View projects <ArrowRight size={17}/></Link>
            <Link href="/contact" className="btn">Get in touch <ArrowUpRight size={17}/></Link>
          </div>
          <Socials/>
        </div>
        <Postcard/>
      </div>
      <OverviewLinks>
        <li><a href="#experience">
          <BriefcaseBusiness aria-hidden="true"/>
          <strong>{profile.company}</strong>
          AI Internship
        </a></li>
        <li><a href="#about"><GraduationCap aria-hidden="true"/><strong>Thapar Institute</strong>Computer Engineering</a></li>
        <li><a href="#about"><Award aria-hidden="true"/><strong>₹2 lakh</strong>Merit Scholarship</a></li>
        <li><a href="#about"><CalendarDays aria-hidden="true"/><strong>June 2027</strong>Expected Graduation</a></li>
      </OverviewLinks>
    </section>
    <section className="wrap section" id="work">
      <div className="section-title"><h2>Selected work</h2><Link href="/projects">All projects <ArrowUpRight size={17}/></Link></div>
      <article className="feature">
        <div className="feature-copy">
          <div className="eyebrow"><span className="signal"/> Featured project</div>
          <h3>Argus</h3>
          <p>{projects[0].summary}</p>
          <div className="actions">
            <Link className="btn primary" href="/projects/argus">Read case study <ArrowRight size={16}/></Link>
            <Link className="textlink" href="/projects/argus#recording"><Play size={15}/> Watch demo</Link>
          </div>
        </div>
        <Link className="illustration" href="/projects/argus#try" aria-label="Try the Argus approval simulation">
          <Image src="/argus.svg" alt="Concept drawing of Argus assistive glasses" width={540} height={288}/>
        </Link>
      </article>
      <Work projects={projects.slice(1,3)}/>
    </section>
    <section className="wrap section split" id="experience" tabIndex={-1} aria-label="Experience">
      <h2>Experience</h2>
      <article><div className="job"><h3>{profile.company}</h3><span>{profile.period}</span></div>
        <h4><BriefcaseBusiness size={17}/>{profile.position} · Healthcare software · Remote</h4>
        <ul className="bullets">{profile.experience.map(text=>
          <li key={text}>{text.split(/(\d+%|under [\d.]+ seconds per document)/).map((part, i) =>
            i % 2 ? <strong key={i}>{part}</strong> : part
          )}</li>
        )}</ul>
      </article>
    </section>
    <section className="wrap section split" id="about" tabIndex={-1} aria-label="About me">
      <h2>About me</h2>
      <article className="prose-copy">
        <p>I started with a computer science diploma at Ambedkar DSEU in New Delhi. As an event lead at our Google Developer Student Club, I ran workshops and helped bring more than 50 developers together for a campus hackathon.</p>
        <p>I joined Thapar through lateral entry with a ₹2 lakh merit scholarship. These days I’m interested in the decisions behind an AI response, from which document a search engine retrieves to when a browser agent should ask permission.</p>
        <h4><GraduationCap size={20}/> Computer Engineering · Thapar Institute of Engineering &amp; Technology · Class of 2027</h4>
      </article>
    </section>
    <section className="wrap section split">
      <h2>Tools I use</h2>
      <dl>{[["AI & retrieval","LangGraph, Vectra, Transformers.js, Tesseract OCR"],["Backend","Python, FastAPI, TypeScript, Node.js, Fastify"],["Data & infrastructure","PostgreSQL, Supabase, Redis, BullMQ, GitHub Actions"],["Interfaces & systems","React, Next.js, Chrome extensions, C++"]].map(([k,v])=><div className="tool" key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    </section>
  </Site>;
}
