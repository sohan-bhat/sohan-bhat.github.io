import React from 'react';
import Toolbar from '../components/Toolbar';
import Footer from '../components/Footer';
import PageHead from '../components/PageHead';
import '../styles/Pages.css';

// The Photos page: every photo of me the site has, the one on the home page
// first, each with the portrait's edge and shadow. No link points here, and
// the sitemap lists the page with both pictures, so image search shows both
// when someone searches my name.
const photos = [
    { name: 'sohan-bhat', widths: [320, 600, 960], alt: 'Sohan Bhat' },
    { name: 'sohan', widths: [320, 600, 1200], alt: 'Sohan Bhat in the Rocky Mountains' },
];

const PhotosPage = () => (
    <>
        <Toolbar />
        <main className="page">
            <div className="container">
                <PageHead title="Photos" />
                <ul className="photo-wall">
                    {photos.map((photo) => (
                        <li key={photo.name}>
                            <img
                                src={`/imgs/${photo.name}-600.webp`}
                                srcSet={photo.widths.map((w) => `/imgs/${photo.name}-${w}.webp ${w}w`).join(', ')}
                                sizes="(max-width: 600px) 92vw, 480px"
                                width="480"
                                height="480"
                                alt={photo.alt}
                            />
                        </li>
                    ))}
                </ul>
            </div>
        </main>
        <Footer />
    </>
);

export default PhotosPage;
