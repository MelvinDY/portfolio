import InlineScript from '../inline-script'
import { BOOT_LOADER } from './hero-boot'
import s from './loader.module.css'

/** Fills the screen with the hero's colour until the first film can play, then closes down to the panel. See hero-boot.ts. */
export default function HeroLoader() {
  return (
    <>
      <InlineScript html={BOOT_LOADER} />
      <div className={s.loader} data-loader="" aria-hidden="true">
        <div className={s.pour}>
          <i /><i /><i /><i />
          <span className={s.word} data-word="">Melvin Yogiana</span>
        </div>
      </div>
    </>
  )
}
