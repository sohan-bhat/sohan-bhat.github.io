import { watchBar } from './bar';
import { slideRow } from './row';
import { openPhoto } from './photo';

// What a page does beyond showing itself. Each script looks for its own part
// of the page and stops where there is none, so every page runs them all.
export default function start() {
    watchBar();
    slideRow();
    openPhoto();
}
