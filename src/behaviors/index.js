import { watchBar } from './bar';
import { slideRow } from './row';
import { floatHead } from './head';
import { openPhoto } from './photo';
import { openMail } from './email';
import { countReads } from './counts';
import { setYear } from './year';

// What a page does beyond showing itself. Each script looks for its own part
// of the page and stops where there is none, so every page runs them all.
export default function start() {
    watchBar();
    slideRow();
    floatHead();
    openPhoto();
    openMail();
    countReads();
    setYear();
}
