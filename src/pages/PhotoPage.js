import React from 'react';
import Toolbar from '../components/Toolbar';
import Footer from '../components/Footer';
import PageHead from '../components/PageHead';
import Photo from '../components/Photo';
import TextLink from '../components/TextLink';
import photos from '../data/photos';
import '../styles/Pages.css';

// One photo on a page of its own, as large as the window has room for, with
// the others beside it, or under it where there is no room beside. Image
// search sends a visitor here.
const shape = ({ size: [width, height] }) => ({ '--shape': (width / height).toFixed(4) });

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
                        <Photo photo={photo} sizes="(max-width: 1000px) 92vw, 952px" fetchPriority="high" />
                    </div>
                    <nav className="photo-others" aria-label="More photos">
                        <ul className="photo-row">
                            {photos
                                .filter(({ name }) => name !== photo.name)
                                .map((other) => (
                                    <li key={other.name} style={shape(other)}>
                                        <a href={`/photos/${other.name}/`}>
                                            <Photo photo={other} sizes="(max-width: 600px) 45vw, 220px" loading="lazy" />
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
