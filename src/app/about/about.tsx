import Image from 'next/image'
import Link from 'next/link'
import PurinConfetti from '../components/purin-confetti'
import { purinSprites } from './purin-sprites'
import LoopFilm from './loop-film'
import Plate from './plate'
import Shell, { Contact, Years } from './shell'
import s from './about.module.css'

const Caption = ({ name, note, line }: { name: string; note: string; line?: string }) => (
  <figcaption><b>{name}</b><i>/</i>{note}{line && <span>{line}</span>}</figcaption>
)

const Film = ({ id, name, note, line }: { id: string; name: string; note: string; line: string }) => (
  <figure>
    <Link href="/projects/software">
      <div className={s.plate}><LoopFilm id={id} label={`${name} film`} /></div>
      <Caption name={name} note={note} line={line} />
    </Link>
  </figure>
)

/** The story and the years on the left, the pictures that go with them on the right. */
export default function About() {
  return (
    <Shell>
      <div className={s.about}>
        <div className={s.text}>
          <h1>I’m a pricing analyst at Blackwoods, and I build software too.</h1>
          <p>I came to Sydney to study Computer Science at UNSW and fell for two things at once: finding the story in data, and building the thing that shows it to people.</p>
          <p>Before Blackwoods I turned market data into models at Foresight Analytics, and built Podium, a live Q&amp;A app for town halls, with UNSW and Atlassian.</p>
          <p>Outside of work I hunt for good coffee, plan the next trip, and hang out with my cats, Pebble and Purin.</p>
          <Contact />
          <Years />
        </div>
        {/* two columns, filled top to bottom: the first three make the left one */}
        <div className={s.wall}>
          <figure>
            <PurinConfetti sprites={purinSprites()}>
              <Plate palette={['#E8763A', '#F2A56B', '#F0B9C8', '#B9A7E6', '#FBE3D2']} seed={3.4} tall>
                <Image className={s.photo} src="/melvin.jpg" alt="Melvin holding Purin, a grey and white cat in a brown otter hat" width={768} height={1024} sizes="360px" priority />
              </Plate>
            </PurinConfetti>
            <Caption name="Melvin and Purin" note="Sydney" />
          </figure>
          <Film id="peersuade" name="Peersuade" note="UNIHACK 2026" line="Most Fun Idea and Best Design" />
          <figure>
            <Plate palette={['#7C8FE0', '#B3C0F2', '#F3C9BE', '#F0A98A', '#FBEDE4']} seed={6.2}>
              <Image className={s.drawn} src="/cats/pebble.webp" alt="Drawing of Pebble the cat on its back, hugging a blue toy fish" width={800} height={800} sizes="280px" />
            </Plate>
            <Caption name="Pebble" note="As a drawing" />
          </figure>
          <Film id="podium" name="Podium" note="2025" line="With UNSW and Atlassian" />
          <figure>
            <Plate palette={['#E59AAE', '#F3BFC4', '#F8DDCB', '#B7A6E4', '#FDF0E8']} seed={8.1}>
              <Image className={s.cat} src="/purin/purin4.png" alt="Purin looking back, tail hanging down" width={196} height={256} unoptimized />
            </Plate>
            <Caption name="Purin" note="At home" />
          </figure>
          <figure>
            <div className={s.plate}><LoopFilm id="unsw" label="UNSW logo montage" /></div>
            <Caption name="UNSW" note="2023 to 2026" line="Computer Science" />
          </figure>
          <Film id="ratemyaccom" name="Rate My Accom" note="Live site" line="Student housing reviews" />
        </div>
      </div>
    </Shell>
  )
}
