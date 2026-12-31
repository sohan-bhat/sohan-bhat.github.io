import React from 'react';
import Toolbar from '../components/Toolbar';
import Footer from '../components/Footer';
import PageHead from '../components/PageHead';
import Photo from '../components/Photo';
import TextLink from '../components/TextLink';
import photos from '../data/photos';

// One photo on a page of its own, as large as the window has room for, with
// the others beside it, or under it where there is no room beside. Image
// search sends a visitor here.
const ratio = ({ size: [width, height] }) => width / height;
const shape = (photo) => ({ '--shape': ratio(photo).toFixed(4) });

// How wide each photo is shown. The large one is as tall as the window has
// room for, as in Pages.css, and the others stand at most 184px tall, of
// which 2px is their edge.
const largeSizes = (photo) => `(max-width: 600px) calc(100vw - 3rem), calc((100vh - 14rem) * ${ratio(photo).toFixed(2)})`;
const otherSizes = (photo) => `(max-width: 600px) ${Math.round(ratio(photo) * 30)}vw, ${Math.round(ratio(photo) * 184) - 2}px`;

const PhotoPage = ({ photo }) => (
    <>
        <Toolbar current="photos" />
        <main className="page photo-page">
            <div className="container">
                <PageHead title={photo.alt}>
                    <TextLink className="photo-all" href="/photos/">
                        All photos
                    </TextLink>
                </PageHead>
                <div className="photo-view">
                    <div className="photo-large" style={shape(photo)}>
                        <Photo photo={photo} sizes={largeSizes(photo)} fetchPriority="high" />
                    </div>
                    <nav className="photo-others" aria-label="More photos">
                        <ul className="photo-row">
                            {photos
                                .filter(({ name }) => name !== photo.name)
                                .map((other) => (
                                    <li key={other.name} style={shape(other)}>
                                        <a href={`/photos/${other.name}/`}>
                                            <Photo photo={other} sizes={otherSizes(other)} loading="lazy" decoding="async" />
                                        </a>
                                    </li>
                                ))}
                        </ul>
                    </nav>
                </div>
            </div>
        </main>
        <Footer />
    </>
);

export default PhotoPage;
