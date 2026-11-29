import React from 'react';
import Image from '../../components/Image';
import { editorialMan, editorialWoman } from '../../assets';

export default function About() {
    return (
        <>
            <main id="main">
                <div className="page">
                    <section className="about-top">
                        <div>
                            <div className="eyebrow">About us</div>

                            <h1>
                                Style for
                                <br />
                                Everyone.
                            </h1>

                            <p>
                                Style is personal. FitCheck is a space to notice what feels like
                                you, try something new, and build confidence in the clothes you
                                already love.
                            </p>

                            <p>
                                From everyday outfits to your next favorite aesthetic, a little
                                reflection can make getting dressed feel easier.
                            </p>
                        </div>

                        <div className="about-photos">
                            <Image src={editorialMan} alt="Relaxed monochrome styling" />
                            <Image src={editorialWoman} alt="Warm tailored styling" />
                            <span className="tagline">
                                Different styles.
                                <br />
                                Same confidence.
                            </span>
                        </div>
                    </section>

                    <section className="grid3 values">
                        {[
                            [
                                'Our Mission',
                                'Make personal styling feel approachable, creative, and part of everyday life.',
                            ],
                            [
                                'Our Vision',
                                'A space where everyone can explore their taste and feel confident in what they wear.',
                            ],
                            [
                                'Our Approach',
                                'Start with your own outfits. Notice the details. Try small changes that feel right for you.',
                            ],
                        ].map(([t, p]) => (
                            <article className="card" key={t}>
                                <span className="circle-icon">✦</span>
                                <h3>{t}</h3>
                                <p>{p}</p>
                            </article>
                        ))}
                    </section>

                    <section className="principles">
                        <div>
                            <strong>AestheticAnalyzer</strong>
                            <span>Outfit details &amp; style patterns</span>
                        </div>
                        <div>
                            <strong>StyleMentor</strong>
                            <span>Weekly ideas &amp; inspiration</span>
                        </div>
                        <div>
                            <strong>You, always.</strong>
                            <span>Your taste comes first</span>
                        </div>
                    </section>
                </div>
            </main>

            <Footer />
        </>
    );
}

function Footer() {
    return (
        <footer className="footer">
            <span>FitCheck · Your style. Your confidence.</span>
            <div>
                <a href="/">Home</a> &nbsp; / &nbsp; <a href="/contact">Contact</a>
            </div>
        </footer>
    );
}
