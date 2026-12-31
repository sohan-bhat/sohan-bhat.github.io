import React from 'react';
import Toolbar from '../components/Toolbar';
import Footer from '../components/Footer';
import PageHead from '../components/PageHead';
import Photo from '../components/Photo';
import photos from '../data/photos';

// The Photos page: every photo of me the site has, in two columns, each in
// its own shape with a few words under it. A photo opens its own page. The
// one link here is in the home page's photo, opened larger. The first photo
// in each column is on the first screen of a laptop, so neither is lazy.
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
                                .map((photo, i) => (
                                    <li key={photo.name}>
                                        <a href={`/photos/${photo.name}/`}>
                                            <Photo
                                                photo={photo}
                                                sizes="(max-width: 600px) calc(100vw - 3rem), (max-width: 1000px) 45vw, 454px"
                                                {...(i > 0 ? { loading: 'lazy', decoding: 'async' } : { fetchPriority: photo === photos[0] ? 'high' : undefined })}
                                            />
                                            <span className="photo-words">
                                                <span className="lined ink">{words(photo.alt)}</span>
                                            </span>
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
