import React, { useEffect } from 'react';
import { pageFor } from './pages';
import start from './behaviors';

// `path` is the address being shown. The browser passes its own
// (src/index.js) and the build passes each page's in turn
// (scripts/prerender.js).
function App({ path = '/' }) {
    const Page = pageFor(path);
    useEffect(start, []);
    return (
        <div className="App">
            <Page />
        </div>
    );
}

export default App;
