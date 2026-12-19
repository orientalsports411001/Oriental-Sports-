import React from 'react';
import { Reveal, Stagger, StaggerItem } from '../motion/Reveal';

interface WorkPhoto {
  id: string;
  /** Which tile of the collage this photo fills (see .work-item-* in pages.css). */
  slot: string;
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  /** A computer-made design image, not a photograph of finished work. */
  concept?: boolean;
}

const base = (name: string) => `/images/work/${name}`;

const PHOTOS: WorkPhoto[] = [
  { id: 'rooftop', slot: 'a', src: base('rooftop-multisport-court'), alt: 'Rooftop pickleball court with blue and orange surface, green run-off and net enclosure', caption: 'Rooftop court, coloured surface, line marking and net enclosure', width: 1400, height: 1351 },
  { id: 'hall-two', slot: 'c', src: base('badminton-hall-two-courts'), alt: 'Indoor hall with two badminton courts, green playing area and blue surround', caption: 'Indoor badminton hall, two courts', width: 1400, height: 626 },
  { id: 'hall-marking', slot: 'b', src: base('badminton-hall-marking'), alt: 'Badminton court during line marking, with masking tape still on the floor', caption: 'Badminton court at the line-marking stage', width: 1400, height: 1351 },
  { id: 'play-unit', slot: 'd', src: base('playground-flooring-play-unit'), alt: 'Children’s play unit on a yellow, blue and red rubber surface', caption: 'Playground rubber flooring around a play unit', width: 1200, height: 1269 },
  { id: 'play-blue', slot: 'e', src: base('playground-flooring-blue'), alt: 'Blue granular rubber playground surface with yellow and red borders', caption: 'Playground rubber flooring, colour zones', width: 1200, height: 1269 },
  { id: 'concept', slot: 'f', src: base('playground-design-concept'), alt: 'Computer-made design image of a children’s play area with colour-zoned flooring', caption: 'Design concept for a play area (render, not a finished site)', width: 1271, height: 1237, concept: true },
];

/** Photos of surfaces and courts, with plain captions. No client names, specs or dates are claimed. */
export const WorkGallery: React.FC = () => (
  <section className="container section work-gallery" aria-labelledby="work-gallery-title">
    <Reveal>
      <p className="eyebrow">Surfaces and courts</p>
      <h2 id="work-gallery-title" className="display d-2">On site.</h2>
    </Reveal>
    <Stagger as="ul" className="work-grid" stagger={0.06} amount={0.05}>
      {PHOTOS.map((p) => (
        <StaggerItem as="li" key={p.id} className={`work-item work-item-${p.slot}`}>
          <figure>
            <img
              src={`${p.src}.webp`}
              srcSet={`${p.src}-sm.webp 640w, ${p.src}.webp ${p.width}w`}
              sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
              width={p.width}
              height={p.height}
              alt={p.alt}
              loading="lazy"
              decoding="async"
            />
            <figcaption>{p.caption}</figcaption>
          </figure>
        </StaggerItem>
      ))}
    </Stagger>
  </section>
);

export default WorkGallery;
