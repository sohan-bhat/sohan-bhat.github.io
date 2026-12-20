import React from 'react';
import Toolbar from '../components/Toolbar';
import Header from '../components/Header';
import Tally from '../components/Tally';
import WriteUps from '../components/WriteUps';
import Projects from '../components/Projects';
import Competitions from '../components/Competitions';
import Footer from '../components/Footer';

// The home page: the intro, three things I have done, a short look at the projects, the
// write-ups, then the competitions. The certificates are on the Competitions page only. Each part has its own page
// that shows it in full.
//
// On a phone the order is set in src/styles/Header.css: the projects come
// straight after the intro too, then the write-ups, the competitions and the
// certificates, a block of words between two blocks of pictures.
const Home = () => (
    <>
        <Toolbar />
        <main className="home">
            <Header />
            <Tally />
            <Projects />
            <div className="container intro-more">
                <WriteUps />
            </div>
            <Competitions />
        </main>
        <Footer />
    </>
);

export default Home;
