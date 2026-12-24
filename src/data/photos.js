// Every photo of me on the site, in the order the Photos page shows them.
// Each also has a page of its own, at /photos/<name>/. `file` names the
// photo's pictures in public/imgs, one WebP for each of `widths`, and the
// widest is `size` pixels across and down. `alt` says who and what the photo
// shows, and is the heading of the photo's page too. `about` is that page's
// description in search results.
//
// A photo keeps its file name for good, since image search knows a picture
// by its address. `sohan` and `sohan-bhat` were the home page's first two.
const photos = [
    {
        name: 'koi-pond',
        file: 'sohan-bhat-koi-pond',
        widths: [600, 800, 1200],
        size: [1200, 1600],
        alt: 'Sohan Bhat beside a koi pond',
        about: 'Sohan Bhat crouches beside a garden pond full of orange koi in a light gray shirt and brown pants.',
    },
    {
        name: 'rocky-mountains',
        file: 'sohan',
        widths: [320, 600, 1200],
        size: [1200, 1200],
        alt: 'Sohan Bhat in the Rocky Mountains',
        about: 'Sohan Bhat in the Rocky Mountains in a cream NY cap and a red plaid shirt with a gray hood.',
    },
    {
        name: 'ny-cap',
        file: 'sohan-bhat',
        widths: [320, 600, 960],
        size: [960, 960],
        alt: 'Sohan Bhat in a red NY cap',
        about: 'A selfie of Sohan Bhat in a red NY cap and a white shirt, taken outside on a sunny day.',
    },
    {
        name: 'headshot',
        file: 'sohan-bhat-headshot',
        widths: [600, 800, 1200],
        size: [1200, 1600],
        alt: 'Sohan Bhat smiling in a garden',
        about: 'Sohan Bhat smiles at the camera in a garden with green leaves all around and a koi pond on one side.',
    },
    {
        name: 'watching-koi',
        file: 'sohan-bhat-watching-koi',
        widths: [600, 800, 1200],
        size: [1200, 900],
        alt: 'Sohan Bhat watching koi swim',
        about: 'Sohan Bhat crouches beside a garden pond and watches the orange koi swim past.',
    },
    {
        name: 'koi-fish',
        file: 'sohan-bhat-koi-fish',
        widths: [600, 800, 1200],
        size: [1200, 900],
        alt: 'Sohan Bhat in front of a school of koi',
        about: 'Sohan Bhat crouches in front of a garden pond with a school of orange koi in the water behind.',
    },
];

export default photos;
