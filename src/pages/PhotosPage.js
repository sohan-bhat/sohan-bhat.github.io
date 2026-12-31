import React from 'react';
import Toolbar from '../components/Toolbar';
import Footer from '../components/Footer';
import PageHead from '../components/PageHead';
import Photo from '../components/Photo';
import photos from '../data/photos';
import '../styles/Pages.css';

// The Photos page: every photo of me the site has, in two columns, each in
// its own shape with a few words under it. A photo opens its own page. The
// one link here is in the home page's photo, opened larger.
const words = (alt) => {
    const rest = alt.replace('Sohan Bhat ', '');
    return rest[0].toUpperCase() + rest.slice(1);
};

const PhotosPage = () => (
    <>
        <Toolbar current="photos" />
        <main className="page photo-page">
            <div className="container">
                <PageHead title="Photos of Sohan Bhat" />
                <div className="photo-wall">
                    {[0, 1].map((side) => (
                        <ul key={side}>
                            {photos
                                .filter((photo, i) => i % 2 === side)
                                .map((photo) => (
                                    <li key={photo.name}>
                                        <a href={`/photos/${photo.name}/`}>
                                            <Photo
                                                photo={photo}
                                                sizes="(max-width: 600px) 92vw, 456px"
                                                {...(photo === photos[0] ? { fetchPriority: 'high' } : { loading: 'lazy' })}
                                            />
                                            <span className="photo-words link">{words(photo.alt)}</span>
                                        </a>
                                    </li>
                                ))}
                        </ul>
                    ))}
                </div>
            </div>
        </main>
        <Footer />
    </>
);

export default PhotosPage;
